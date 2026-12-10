"use client";

import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { useActionState } from "react";
import { RiLoader2Fill } from "@remixicon/react";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { signUp } from "@/features/dashboard/actions";
import { useI18n } from "@/features/i18n/locale";
import { CountryLine } from "@/features/phones/CountryLine";
import { AuthScreen } from "@/features/dashboard/components/AuthScreen";

type ActionState = {
  message: string | null;
  formData: {
    phone: string;
    name?: string;
  };
};

const initialState: ActionState = {
  message: null,
  formData: { phone: "", name: "" },
};

const field = "mt-2 border-white/15 bg-white/5 text-white placeholder:text-white/40";

function SubmitButton() {
  const { pending } = useFormStatus();
  const { t } = useI18n();
  return (
    <Button type="submit" className="w-full bg-[#eeff00] py-2 font-medium text-black hover:bg-[#eeff00]/90" disabled={pending}>
      {pending ? <RiLoader2Fill className="size-4 shrink-0 animate-spin" /> : t('auth.create')}
    </Button>
  );
}

export function SignUpForm() {
  const { t } = useI18n();
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction] = useActionState(
    async (prevState: ActionState, formData: FormData): Promise<ActionState> => signUp(prevState, formData),
    initialState,
  );
  const [phone, setPhone] = useState(state.formData.phone);
  useEffect(() => { setPhone(state.formData.phone) }, [state.formData.phone]);

  return (
    <AuthScreen
      title={t('auth.driverTitle')}
      lead={<>{t('auth.driverLead')} <Link href="/dashboard/signin" className="font-semibold text-[#eeff00]">{t('auth.haveAccount')}</Link></>}
      footer={t('auth.pinReset')}
    >
      <form action={formAction} className="mt-8 space-y-4">
        <div>
          <Label htmlFor="name" className="text-sm font-medium text-white">{t('auth.name')}</Label>
          <Input id="name" name="name" autoComplete="name" required maxLength={80} defaultValue={state.formData.name} className={field} />
        </div>
        <div>
          <Label htmlFor="phone" className="text-sm font-medium text-white">{t('auth.phone')}</Label>
          <Input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required placeholder="415 555 2671" value={phone} onChange={event => setPhone(event.target.value)} className={field} />
          <CountryLine phone={phone} className="mt-2 text-sm text-white/70" />
        </div>
        <div>
          <Label htmlFor="pin" className="text-sm font-medium text-white">{t('auth.pin')}</Label>
          <div className="relative mt-2">
            <Input
              type={showPassword ? "text" : "password"}
              id="pin"
              name="pin"
              autoComplete="new-password"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              placeholder="6 digits"
              className={`${field} pr-10`}
              required
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center pr-3 text-white/50 hover:text-white">
              {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </div>
        <SubmitButton />
      </form>
      {state.message && <p role="alert" className="mt-4 rounded-md border border-white/20 bg-white/5 p-3 text-sm text-white">{state.message}</p>}
    </AuthScreen>
  );
}
