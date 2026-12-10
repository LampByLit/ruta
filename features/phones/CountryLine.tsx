'use client'

import { useI18n } from '@/features/i18n/locale'
import { phoneCountry } from './parse'

/** The country a number belongs to. +1 covers the United States and Canada. */
export function CountryLine({ phone, className = 'text-sm text-white/70' }: { phone: string; className?: string }) {
  const { t } = useI18n()
  const country = phoneCountry(phone)
  const label = country === 'PE' ? t('account.countryPe') : country ? t('account.countryUs') : t('auth.countryWaiting')
  return <p className={className}>{label}</p>
}
