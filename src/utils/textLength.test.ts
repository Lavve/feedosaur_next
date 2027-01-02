import { expect, it } from 'vitest'
import { getTextLength } from '@/utils/textLength'

it('counts Chinese as the longer text it would be in English', () => {
  expect(getTextLength('Everybody appreciates dinosaurs')).toBe(31)
  expect(getTextLength('我喜欢在东京吃寿司。')).toBe(36)
})
