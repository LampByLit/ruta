import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_STORE_LOGO_ICON } from '../features/platform/settings/branding/store-logo'

test('the site shows the Ruta logo and icon files, not the old default mark', async () => {
  const { createHash } = await import('node:crypto')
  const { readFileSync } = await import('node:fs')
  const logo = readFileSync(new URL('../public/ruta.png', import.meta.url))
  const icon = readFileSync(new URL('../public/rutaico.png', import.meta.url))
  assert.equal(createHash('sha256').update(logo).digest('hex'), '2c4876eb8f35dd3ddb0621900d5318fa95ed2cd5269caa55779d5579320b474f')
  assert.equal(createHash('sha256').update(icon).digest('hex'), '92ff0b1c4f9360a24cc896ac0745170e633c9c4903f19fc4cc0e3a6166c76002')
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
