import { useTranslations } from 'next-intl'
import { useRef, useState, useTransition } from 'react'
import { saveFilter } from '@/app/(app)/(feeds)/filters/actions'
import { useAppNavigation } from '@/hooks/useAppNavigation'
import { useNotify } from '@/hooks/useNotify'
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
  isEnabled: wasEnabled,
  returnTo,
  templates,
}: FilterFormProps) => {
  const t = useTranslations('filters')
  const { goBack } = useAppNavigation()
  const { showSuccess } = useNotify()
  const [isPending, startTransition] = useTransition()
  const [isEnabled, setIsEnabled] = useState(wasEnabled)
  const [error, setError] = useState<string>()
  /** The page it goes to is loaded again, and until then this one is shown. */
  const [isLeaving, setIsLeaving] = useState(false)
  const nextKey = useRef(initialDraft.conditions.length)
  const [rows, setRows] = useState<Row[]>(
    initialDraft.conditions.map((condition, key) => ({ ...condition, key }))
  )
  const firstChoice =
    templates.find(({ isSending }) => isSending) ?? templates.at(0)
  const [rest, setRest] = useState({
    subscriptionId: initialDraft.subscriptionId,
    categoryId: initialDraft.categoryId,
    match: initialDraft.match,
    action: initialDraft.action,
    notifies: initialDraft.notifies,
    name: initialDraft.name,
    templateIds: initialDraft.notifies
      ? initialDraft.templateIds
      : firstChoice
        ? [firstChoice.id]
        : [],
  })

  const notifies = rest.notifies && rest.action !== 'hide'
  const draft: FilterDraft = {
    subscriptionId: rest.subscriptionId,
    categoryId: rest.categoryId,
    match: rest.match,
    conditions: rows.map(({ field, op, value }) => ({
      field,
      op,
      value: value.trim(),
    })),
    action: rest.action,
    notifies,
    name: rest.name.trim(),
    templateIds: notifies ? rest.templateIds.toSorted((a, b) => a - b) : [],
  }
  const isComplete = draft.conditions.every(({ value }) => value !== '')
  const hasChanges =
    isEnabled !== wasEnabled ||
    JSON.stringify(draft) !== JSON.stringify(initialDraft)

  const save = () =>
    startTransition(async () => {
      const result = await saveFilter(id, draft, isEnabled)
      if ('error' in result) {
        setError(result.error)
        return
      }
      showSuccess(
        isEnabled ? t('savedDone', { count: result.count }) : t('savedOff')
      )
      setIsLeaving(true)
      goBack(returnTo)
    })

  return {
    draft,
    isEnabled,
    setIsEnabled,
    name: rest.name,
    templateIds: rest.templateIds,
    rows,
    error,
    isPending: isPending || isLeaving,
    isComplete,
    canSave:
      isComplete &&
      (!notifies || draft.templateIds.length > 0) &&
      (draft.action !== 'none' || draft.notifies) &&
      (id === null || hasChanges),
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
