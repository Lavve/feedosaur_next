import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useSnackbar } from 'notistack'
import { useRef, useState, useTransition } from 'react'
import { saveFilter } from '@/app/(app)/filters/actions'
import type { FilterFormProps } from '@/types/components'
import type { FilterCondition, FilterDraft } from '@/types/filters'

type Row = FilterCondition & { key: number }

const NEW_CONDITION: FilterCondition = {
  field: 'title',
  op: 'contains',
  value: '',
}

export const useFilterForm = ({
  id,
  draft: initialDraft,
  returnTo,
}: FilterFormProps) => {
  const t = useTranslations('filters')
  const router = useRouter()
  const { enqueueSnackbar } = useSnackbar()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string>()
  const nextKey = useRef(initialDraft.conditions.length)
  const [rows, setRows] = useState<Row[]>(
    initialDraft.conditions.map((condition, key) => ({ ...condition, key }))
  )
  const [rest, setRest] = useState({
    subscriptionId: initialDraft.subscriptionId,
    match: initialDraft.match,
    action: initialDraft.action,
  })

  const draft: FilterDraft = {
    subscriptionId: rest.subscriptionId,
    match: rest.match,
    conditions: rows.map(({ field, op, value }) => ({
      field,
      op,
      value: value.trim(),
    })),
    action: rest.action,
  }
  const isComplete = draft.conditions.every(({ value }) => value !== '')
  const hasChanges = JSON.stringify(draft) !== JSON.stringify(initialDraft)

  const save = () =>
    startTransition(async () => {
      const result = await saveFilter(id, draft)
      if ('error' in result) {
        setError(result.error)
        return
      }
      enqueueSnackbar(t('savedDone', { count: result.count }), {
        variant: 'success',
      })
      router.push(returnTo)
    })

  return {
    draft,
    rows,
    error,
    isPending,
    isComplete,
    // A new filter can be saved as it is, for example from an article
    canSave: isComplete && (id === null || hasChanges),
    save,
    change: (changes: Partial<typeof rest>) =>
      setRest(current => ({ ...current, ...changes })),
    changeCondition: (key: number, changes: Partial<FilterCondition>) =>
      setRows(current =>
        current.map(row => (row.key === key ? { ...row, ...changes } : row))
      ),
    addCondition: () =>
      setRows(current => [
        ...current,
        { ...NEW_CONDITION, key: nextKey.current++ },
      ]),
    removeCondition: (key: number) =>
      setRows(current => current.filter(row => row.key !== key)),
  }
}
