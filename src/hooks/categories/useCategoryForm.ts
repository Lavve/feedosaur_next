import { useState, useTransition } from 'react'
import { submitCategory } from '@/app/(app)/categories/actions'
import type { CategoryDraft, CategoryFeed } from '@/types/categories'
import type { CategoryFormProps } from '@/types/components'

/** The order in which feeds were chosen does not matter. */
const toComparable = (draft: CategoryDraft) =>
  JSON.stringify({
    ...draft,
    name: draft.name.trim(),
    subscriptionIds: [...draft.subscriptionIds].sort((a, b) => a - b),
  })

export const useCategoryForm = ({
  id,
  draft: initialDraft,
  categories,
}: CategoryFormProps) => {
  const [draft, setDraft] = useState(initialDraft)
  const [error, setError] = useState<string>()
  const [isPending, startTransition] = useTransition()

  const name = draft.name.trim().toLowerCase()
  const change = (changes: Partial<CategoryDraft>) =>
    setDraft(current => ({ ...current, ...changes }))

  return {
    draft,
    error,
    isPending,
    canSave: name !== '' && toComparable(draft) !== toComparable(initialDraft),
    willMerge: categories.some(
      category => category.id !== id && category.name.toLowerCase() === name
    ),
    // Leaves the page when it works
    save: () =>
      startTransition(async () => {
        const result = await submitCategory(id, draft)
        setError(result?.error)
      }),
    change,
    toggleFeed: (feedId: number) =>
      change({
        subscriptionIds: draft.subscriptionIds.includes(feedId)
          ? draft.subscriptionIds.filter(other => other !== feedId)
          : [...draft.subscriptionIds, feedId],
      }),
    getOtherCategory: ({ categoryId }: CategoryFeed) =>
      categoryId === id
        ? undefined
        : categories.find(category => category.id === categoryId)?.name,
  }
}
