'use client'

import type { ReactNode } from 'react'
import { useI18n } from '@/features/i18n/locale'
import { Logo } from './Logo'

function AuthLanguage() {
  const { locale, setLocale, t } = useI18n()
  return <div role="group" aria-label={t('lang.switch')} className="inline-flex h-9 items-center rounded-full bg-white/10 p-0.5">
    {(['en', 'es'] as const).map(code => <button key={code} type="button" aria-pressed={locale === code} onClick={() => setLocale(code)}
      className={`h-8 min-w-10 rounded-full px-2 text-[13px] font-semibold ${locale === code ? 'bg-[#eeff00] text-black' : 'text-white'}`}>
      {t(code === 'en' ? 'lang.en' : 'lang.es')}
    </button>)}
  </div>
}

/** Dark sign-in shell. The logo is the existing wordmark, unchanged. */
export function AuthScreen({ title, lead, children, footer }: { title: string; lead?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  return <main className="flex min-h-svh w-full items-center justify-center bg-black p-6 font-sans text-white md:p-10">
    <div className="w-full max-w-sm">
      <div className="flex items-center justify-between gap-4">
        <Logo aria-hidden="true" />
        <AuthLanguage />
      </div>
      <h1 className="mt-6 text-lg font-semibold">{title}</h1>
      {lead ? <div className="mt-2 text-sm text-white/70">{lead}</div> : null}
      {children}
      {footer ? <div className="mt-6 text-sm text-white/60">{footer}</div> : null}
    </div>
  </main>
}
