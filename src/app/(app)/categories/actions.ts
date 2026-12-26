'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { ROUTES } from '@/constants/routes'
import { getCurrentUser } from '@/lib/auth/session'
import { deleteCategory, getCategory, saveCategory } from '@/lib/db/categories'
import { transaction } from '@/lib/db/client'
import type { CategoryDraft } from '@/types/categories'
import { parseCategoryDraft } from '@/utils/categoryDraft'

type Failure = { error: string }

const getSignedOutText = async () =>
  (await getTranslations('common'))('signedOut')

const showCategories = () => {
  revalidatePath(ROUTES.home, 'layout')
  redirect(ROUTES.categories)
}

/**
 * Creates a category when the id is null. Goes to the list, and returns only
 * when something is wrong.
 */
export const submitCategory = async (
  id: number | null,
  input: CategoryDraft
): Promise<Failure> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  const t = await getTranslations('categories.errors')
  const draft = parseCategoryDraft(input)
  if (!draft) {
    return { error: t('nameMissing') }
  }
  if (id !== null && !getCategory(user.id, Number(id))) {
    return { error: t('notFound') }
  }
  transaction(() => saveCategory(user.id, id, draft))
  return showCategories()
}

export const removeCategory = async (id: number): Promise<Failure> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  transaction(() => deleteCategory(user.id, Number(id)))
  return showCategories()
}
