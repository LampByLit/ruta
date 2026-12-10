'use server';

import { cookies } from 'next/headers';
import { keystoneClient } from '@/features/dashboard/lib/keystoneClient';
import { redirect } from 'next/navigation';
import { removeAuthToken } from '@/features/dashboard/lib/cookies';
import { revalidatePath } from 'next/cache';
import { PUBLIC_REQUEST_ERROR, safeErrorSummary, sanitizeDashboardRedirect } from '../lib/security';
import { canonicalPhone } from '@/features/phones/parse';
import { readLocaleCookie } from '@/features/i18n/cookie';
import { translate, type Locale, type MessageKey } from '@/features/i18n/messages';

function submittedPhone(formData: FormData) {
  return canonicalPhone(String(formData.get('phone') || ''))
}

async function uiLocale(): Promise<Locale> {
  try {
    const jar = await cookies()
    return readLocaleCookie(jar.get('ruta-locale')?.value)
  } catch {
    return 'en'
  }
}

// Legacy storefront callers may pass a password in previous state; never return it.
type AuthState = { message: string | null; formData: { phone: string; name?: string; password?: string } };
const INITIAL_USER_ERROR = 'Unable to create the initial user.';
const DRIVER_MESSAGE: Record<string, MessageKey> = {
  DRIVER_NEED_ADMIN: 'auth.needAdmin',
  DRIVER_NUMBER_TAKEN: 'auth.numberTaken',
  DRIVER_BAD_INPUT: 'auth.badPhone',
  DRIVER_NAME: 'auth.badPhone',
  DRIVER_SIGNED_IN: 'auth.driverFailed',
}

// keystoneClient errors are already reduced to Keystone's user-facing validation text
function withReason(base: string, error: string | undefined) {
  return error && error !== PUBLIC_REQUEST_ERROR ? `${base} ${error}` : `${base} Please try again.`;
}

export async function signIn(prevState: AuthState, formData: FormData) {
  const phone = submittedPhone(formData);
  const pin = String(formData.get('pin') || formData.get('password') || '');
  const from = sanitizeDashboardRedirect(formData.get('from'));
  const kept = { phone: String(formData.get('phone') || '') };
  const failed = async () => ({ message: translate(await uiLocale(), 'auth.signInFailed'), formData: kept });
  if (!phone || !/^\d{6}$/.test(pin)) return failed();

  try {
    const response = await keystoneClient(`
      mutation($phone: String!, $password: String!) {
        authenticate: authenticateUserWithPassword(phone: $phone, password: $password) {
          ... on UserAuthenticationWithPasswordSuccess { sessionToken }
          ... on UserAuthenticationWithPasswordFailure { message }
        }
      }
    `, { phone, password: pin });

    if (!response.success || response.data?.authenticate?.message || !response.data?.authenticate?.sessionToken) {
      return failed();
    }

    const cookieStore = await cookies();
    cookieStore.set('keystonejs-session', response.data.authenticate.sessionToken, {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 30,
    });
  } catch (error) {
    console.error('Sign-in failed:', safeErrorSummary(error));
    return failed();
  }

  // Next.js redirects throw; keep this outside the catch.
  redirect(from);
}

export async function signUp(prevState: AuthState, formData: FormData) {
  const locale = await uiLocale();
  const phone = submittedPhone(formData);
  const pin = String(formData.get('pin') || formData.get('password') || '');
  const name = String(formData.get('name') || '').trim();
  const kept = { phone: String(formData.get('phone') || ''), name };
  if (!name || !phone || !/^\d{6}$/.test(pin)) return { message: translate(locale, 'auth.badPhone'), formData: kept };
  try {
    const response = await keystoneClient(`
      mutation($name: String!, $phone: String!, $pin: String!) {
        becomeDriver(name: $name, phone: $phone, pin: $pin)
      }
    `, { name, phone, pin });
    if (!response.success || !response.data?.becomeDriver) {
      const key = response.error ? DRIVER_MESSAGE[response.error] : undefined;
      return { message: translate(locale, key || 'auth.driverFailed'), formData: kept };
    }
  } catch (error) {
    console.error('Driver signup failed:', safeErrorSummary(error));
    return { message: translate(locale, 'auth.driverFailed'), formData: kept };
  }
  const signedIn = new FormData();
  signedIn.set('phone', String(formData.get('phone') || ''));
  signedIn.set('pin', pin);
  signedIn.set('from', '/dashboard/platform/my-driving');
  return signIn({ message: null, formData: kept }, signedIn);
}

export async function signOut() {
  try {
    await keystoneClient('mutation { endSession }');
  } catch (error) {
    console.error('Logout failed:', safeErrorSummary(error));
  }
  await removeAuthToken();
  revalidatePath('/', 'layout');
  redirect('/dashboard/signin');
}

export async function createInitialUser(
  prevState: { message: string | null; formData: { name: string; phone: string } },
  formData: FormData
) {
  const name = String(formData.get('name') || '');
  const phone = submittedPhone(formData);
  const pin = String(formData.get('pin') || formData.get('password') || '');
  const kept = { name, phone: String(formData.get('phone') || '') };
  if (!phone || !/^\d{6}$/.test(pin)) return { message: translate(await uiLocale(), 'auth.badPhone'), formData: kept };
  try {
    const response = await keystoneClient(`
      mutation($data: CreateInitialUserInput!) {
        authenticate: createInitialUser(data: $data) {
          ... on UserAuthenticationWithPasswordSuccess { item { id } }
        }
      }
    `, { data: { name, phone, password: pin } });
    if (!response.success) {
      return { message: withReason(INITIAL_USER_ERROR, response.error), formData: kept };
    }
    return { data: response.data, formData: kept };
  } catch (error) {
    console.error('Initial user creation failed:', safeErrorSummary(error));
    return { message: withReason(INITIAL_USER_ERROR, undefined), formData: kept };
  }
}

export async function resetPassword(
  prevState: { message: string | null; success: string | null; formData: { email: string } },
  formData: FormData,
  _mode: 'reset' | 'request'
) {
  void prevState
  return { message: 'Ask the owner to set a new PIN.', formData: { email: String(formData.get('email') || '') } };
}

export async function getAuthenticatedUser() {
  return keystoneClient(`
    query AuthenticatedUser {
      authenticatedItem {
        ... on User {
          id email name onboardingStatus
          role { canAccessDashboard canManageOnboarding }
        }
      }
      rideshareCapabilities
    }
  `);
}

export async function getAuthHeaders() {
  const cookieStore = await cookies();
  const keystoneCookie = cookieStore.get('keystonejs-session')?.value;
  return keystoneCookie ? { Cookie: `keystonejs-session=${keystoneCookie}` } : {};
}
