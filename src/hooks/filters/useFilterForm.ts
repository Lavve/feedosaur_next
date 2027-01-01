import { useTranslations } from 'next-intl'
import { useRef, useState, useTransition } from 'react'
import { saveFilter } from '@/app/(app)/(feeds)/filters/actions'
import { useAppNavigation } from '@/hooks/useAppNavigation'
import { useNotify } from '@/hooks/useNotify'
import type { FilterFormProps } from '@/types/components'
import type {
  FilterCondition,
  FilterConditionRow,
  FilterDraft,
} from '@/types/filters'
import { cleanWords } from '@/utils/filterWords'

const NEW_CONDITION: Omit<FilterConditionRow, 'key'> = {
  field: 'title',
  op: 'contains',
  values: [],
  text: '',
}

/** A single word is text that can be changed, and several are chips. */
const toRow = (
  { values, ...condition }: FilterCondition,
  key: number
): FilterConditionRow => ({
  ...condition,
  key,
  values: values.length > 1 ? values : [],
  text: values.length > 1 ? '' : (values.at(0) ?? ''),
})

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
  const [rows, setRows] = useState(initialDraft.conditions.map(toRow))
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
    conditions: rows.map(({ field, op, values, text }) => ({
      field,
      op,
      values: cleanWords([...values, text]),
    })),
    action: rest.action,
    notifies,
    name: rest.name.trim(),
    templateIds: notifies ? rest.templateIds.toSorted((a, b) => a - b) : [],
  }
  const isComplete = draft.conditions.every(({ values }) => values.length > 0)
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
    canShowAll: id !== null && wasEnabled && !hasChanges,
    canSave:
      isComplete &&
      (!notifies || draft.templateIds.length > 0) &&
      (draft.action !== 'none' || draft.notifies) &&
      (id === null || hasChanges),
    save,
    change: (changes: Partial<typeof rest>) =>
      setRest(current => ({ ...current, ...changes })),
    changeCondition: (key: number, changes: Partial<FilterConditionRow>) =>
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
