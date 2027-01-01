import { expect, it } from 'vitest'
import { DEFAULT_READING_SETTINGS } from '@/constants/userSettings'
import { getArticleButtons } from '@/utils/articleButtons'

it('shows every button in one place only, and none that is turned off', () => {
  const settings = { ...DEFAULT_READING_SETTINGS, hasFilterButton: false }
  expect(getArticleButtons({ ...settings, cornerButton: 'save' })).toEqual({
    corner: 'save',
    below: ['read', 'open'],
  })
  expect(
    getArticleButtons({ ...settings, cornerButton: 'nothing' }).below
  ).toEqual(['read', 'save', 'open'])
})
