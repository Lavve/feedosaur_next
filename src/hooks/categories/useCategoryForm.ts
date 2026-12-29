import { type SubmitEvent, useState, useTransition } from 'react'
import { submitCategory } from '@/app/(app)/(feeds)/categories/actions'
import type { CategoryDraft, CategoryFeed } from '@/types/categories'
import type { CategoryFormProps } from '@/types/components'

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
  const [isAsking, setIsAsking] = useState(false)

  const name = draft.name.trim().toLowerCase()
  const change = (changes: Partial<CategoryDraft>) =>
    setDraft(current => ({ ...current, ...changes }))

  const willMerge = categories.some(
    category => category.id !== id && category.name.toLowerCase() === name
  )

  const save = () => {
    setIsAsking(false)
    startTransition(async () => {
      const result = await submitCategory(id, draft)
      setError(result?.error)
    })
  }

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault()
    if (willMerge) {
      setIsAsking(true)
    } else {
      save()
    }
  }

  return {
    draft,
    error,
    isPending,
    canSave: name !== '' && toComparable(draft) !== toComparable(initialDraft),
    willMerge,
    isAsking,
    cancel: () => setIsAsking(false),
    save,
    handleSubmit,
    change,
    getOtherCategory: ({ categoryId }: CategoryFeed) =>
      categoryId === id
        ? undefined
        : categories.find(category => category.id === categoryId)?.name,
  }
}
