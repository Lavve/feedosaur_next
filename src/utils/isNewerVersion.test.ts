import { expect, it } from 'vitest'
import { isNewerVersion } from '@/utils/isNewerVersion'

it('compares numbers and not letters', () => {
  expect(isNewerVersion('v2026.12.10', '2026.12.9')).toBe(true)
  expect(isNewerVersion('2027.01.1', '2026.12.10')).toBe(true)
  expect(isNewerVersion('2026.12.9', '2026.12.10')).toBe(false)
  expect(isNewerVersion('2026.12.10', '2026.12.10')).toBe(false)
})

it('ignores what is not a version', () => {
  expect(isNewerVersion('nightly', '2026.12.10')).toBe(false)
})
