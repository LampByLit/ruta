import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_STORE_LOGO_ICON } from '../features/platform/settings/branding/store-logo'

test('the site shows the Ruta logo and icon files, not the old default mark', async () => {
  const { createHash } = await import('node:crypto')
  const { readFileSync } = await import('node:fs')
  const logo = readFileSync(new URL('../public/ruta.png', import.meta.url))
  const icon = readFileSync(new URL('../public/rutaico.png', import.meta.url))
  assert.equal(createHash('sha256').update(logo).digest('hex'), 'ee3799d2d1aaee46fa175107f62c1cf659e79e4df9d05c3739e08dea51f15d79')
  assert.equal(createHash('sha256').update(icon).digest('hex'), '2a74a957e8d152180026346e85d573f789a12335bccdd6e687ec6605a60f82bc')
  const header = readFileSync(new URL('../features/storefront/screens/RiderApp.tsx', import.meta.url), 'utf8')
  const marks = readFileSync(new URL('../features/brand/marks.tsx', import.meta.url), 'utf8')
  const layout = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8')
  assert.match(header, /<RutaLogo/)
  assert.match(marks, /src="\/ruta\.png"/)
  assert.match(marks, /src="\/rutaico\.png"/)
  assert.doesNotMatch(header, /storeLogoMark|luminous|favicon\.svg/)
  assert.match(layout, /\/rutaico\.png/)
  assert.doesNotMatch(layout, /favicon\.svg|manifest/)
})

test('the wordmark is a short form of the store name', async () => {
  const { storeWordmark } = await import('../features/storefront/lib/store-mark')
  assert.equal(storeWordmark('Harbor Independent Mobility'), 'Harbor')
  assert.equal(storeWordmark('The Harbor Cab Co'), 'The Harbor')
  assert.equal(storeWordmark('Lyft'), 'Lyft')
  assert.equal(storeWordmark('  '), 'Rideshare')
})

test('the default mark is an Untitled UI logo from the picker, in teal', async () => {
  const { LOGO_ICONS } = await import('../features/platform/settings/branding/icon-registry')
  const { DEFAULT_STORE_LOGO_COLOR } = await import('../features/platform/settings/branding/store-logo')
  const { sanitizeStoreLogoSvg } = await import('../features/keystone/utils/storeLogo')
  const match = LOGO_ICONS.find(icon => icon.lightSvg.trim() === DEFAULT_STORE_LOGO_ICON)
  assert.equal(match?.id, 'luminous')
  assert.equal(DEFAULT_STORE_LOGO_COLOR, '314')
  assert.ok(sanitizeStoreLogoSvg(DEFAULT_STORE_LOGO_ICON))
})
