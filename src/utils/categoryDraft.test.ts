import { expect, it } from 'vitest'
import { CATEGORY_NAME_MAX_LENGTH } from '@/constants/categories'
import { parseCategoryDraft } from '@/utils/categoryDraft'

const LONG = 'x'.repeat(CATEGORY_NAME_MAX_LENGTH + 1)
const DRAFT = { name: LONG, color: null, icon: null, subscriptionIds: [] }

it('shortens a new name, but keeps an old one that is too long', () => {
  expect(parseCategoryDraft(DRAFT)?.name).toHaveLength(CATEGORY_NAME_MAX_LENGTH)
  expect(parseCategoryDraft(DRAFT, LONG)?.name).toBe(LONG)
})
