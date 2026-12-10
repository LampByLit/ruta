/** Login numbers we accept while testing: US and Canada share +1, Peru mobiles are +51. */
export type PhoneCountry = 'US' | 'CA' | 'PE'

export function toE164(input: string, country: PhoneCountry): string | null {
  const digits = input.replace(/\D/g, '')
  return country === 'PE' ? peruMobile(digits) : nanp(digits)
}

function nanp(digits: string): string | null {
  const national = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits
  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(national)) return null
  return `+1${national}`
}

export function isLoginPhone(value: string): boolean {
  return /^\+1[2-9]\d{2}[2-9]\d{6}$/.test(value) || /^\+519\d{8}$/.test(value)
}

/** Which country a typed number belongs to, before it is fully valid. +1 is the US and Canada. */
export function phoneCountry(input: string): PhoneCountry | null {
  const trimmed = input.trim()
  if (!trimmed) return null
  if (trimmed.startsWith('+51')) return 'PE'
  if (trimmed.startsWith('+1')) return 'US'
  const digits = trimmed.replace(/\D/g, '')
  if ((digits.length === 9 && digits.startsWith('9')) || (digits.length === 10 && digits.startsWith('09'))) return 'PE'
  if (digits.length === 11 && digits.startsWith('51')) return 'PE'
  if (digits.length === 10 || (digits.length === 11 && digits.startsWith('1'))) return 'US'
  return null
}

/** The value stored on User.phone. A leading +1 or +51 wins; otherwise the digits pick the country. */
export function canonicalPhone(input: string, country?: PhoneCountry | null): string | null {
  const trimmed = input.trim()
  const fromPrefix: PhoneCountry | null = trimmed.startsWith('+51') ? 'PE' : trimmed.startsWith('+1') ? 'US' : null
  const chosen = fromPrefix || country || phoneCountry(trimmed)
  if (!chosen) return null
  const phone = toE164(trimmed, chosen === 'CA' ? 'US' : chosen)
  return phone && isLoginPhone(phone) ? phone : null
}

/** Peru mobile: 9 digits starting with 9. A leading 51 or a trunk 0 is stripped. */
function peruMobile(digits: string): string | null {
  let national = digits
  if (national.startsWith('51') && national.length === 11) national = national.slice(2)
  national = national.replace(/^0+/, '')
  if (!/^9\d{8}$/.test(national)) return null
  return `+51${national}`
}
