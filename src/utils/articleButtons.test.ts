import { expect, it } from 'vitest'
import { DEFAULT_READING_SETTINGS } from '@/constants/userSettings'
import { getArticleButtons } from '@/utils/articleButtons'

it('shows every button in one place only, and none that is turned off', () => {
  const settings = { ...DEFAULT_READING_SETTINGS, hasFilterButton: false }
  expect(
    getArticleButtons({ ...settings, cornerButton: 'save' }, false)
  ).toEqual({
    corner: 'save',
    below: ['read', 'open'],
  })
  expect(
    getArticleButtons({ ...settings, cornerButton: 'nothing' }, false).below
  ).toEqual(['read', 'save', 'open'])
})

it('can only summarize with an AI service', () => {
  const settings = {
    ...DEFAULT_READING_SETTINGS,
    cornerButton: 'summarize' as const,
  }
  expect(getArticleButtons(settings, true).corner).toBe('summarize')
  expect(getArticleButtons(settings, false).corner).toBe('nothing')
  expect(getArticleButtons(DEFAULT_READING_SETTINGS, true).below).toContain(
    'summarize'
  )
  expect(
    getArticleButtons(DEFAULT_READING_SETTINGS, false).below
  ).not.toContain('summarize')
})
