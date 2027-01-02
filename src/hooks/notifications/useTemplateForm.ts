import { useRef, useState, useTransition } from 'react'
import { flushSync } from 'react-dom'
import { submitTemplate } from '@/app/(app)/settings/notifications/actions'
import {
  TEMPLATE_BODY_MAX_LENGTH,
  TEMPLATE_TITLE_MAX_LENGTH,
  TEMPLATE_VARIABLES,
} from '@/constants/notifications'
import { useDeviceTimeZone } from '@/hooks/notifications/useDeviceTimeZone'
import type { TemplateFormProps } from '@/types/components'
import type {
  NotificationEvent,
  Template,
  TemplateDraft,
  TemplateVariable,
} from '@/types/notifications'
import { getDeviceTimeZone } from '@/utils/deviceTimeZone'
import {
  fillTemplate,
  findUnknownVariable,
  isSameTemplate,
} from '@/utils/template'
import { hasSource } from '@/utils/templateDraft'

const MAX_LENGTHS: Record<keyof Template, number> = {
  title: TEMPLATE_TITLE_MAX_LENGTH,
  body: TEMPLATE_BODY_MAX_LENGTH,
}

const toKey = (ids: number[] | null) =>
  ids && [...ids].sort((a, b) => a - b).join()

export const useTemplateForm = ({
  id,
  draft,
  isEnabled: wasEnabled,
  startNames,
  startTexts,
  sampleValues,
  timeZone,
}: TemplateFormProps) => {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [isEnabled, setIsEnabled] = useState(wasEnabled)
  const [values, setValues] = useState(draft)
  const titleRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLInputElement>(null)
  const chosenField = useRef<keyof Template | null>(null)

  const deviceZone = useDeviceTimeZone()

  const { event, targetIds } = values
  const names = TEMPLATE_VARIABLES[event]
  const unknown = {
    title: findUnknownVariable(values.title, names),
    body: findUnknownVariable(values.body, names),
  }

  const hasChanges =
    isEnabled !== wasEnabled ||
    event !== draft.event ||
    values.name !== draft.name ||
    !isSameTemplate(values, draft) ||
    toKey(targetIds) !== toKey(draft.targetIds) ||
    values.frequency !== draft.frequency ||
    values.sendMinute !== draft.sendMinute ||
    (values.sendMinute !== null &&
      deviceZone !== null &&
      deviceZone !== timeZone) ||
    values.skipsEmpty !== draft.skipsEmpty ||
    values.source !== draft.source ||
    toKey(values.subscriptionIds) !== toKey(draft.subscriptionIds) ||
    toKey(values.categoryIds) !== toKey(draft.categoryIds)

  const change = (changes: Partial<TemplateDraft>) =>
    setValues(current => ({ ...current, ...changes }))

  const changeEvent = (newEvent: NotificationEvent) =>
    change({
      event: newEvent,
      // What the user has written is kept
      ...((values.name === '' || values.name === startNames[event]) && {
        name: startNames[newEvent],
      }),
      ...(isSameTemplate(values, startTexts[event]) && startTexts[newEvent]),
    })

  const insert = (variable: TemplateVariable) => {
    const field = chosenField.current ?? 'body'
    const input = (field === 'title' ? titleRef : bodyRef).current
    if (!input) {
      return
    }
    const text = `%${variable}%`
    const value = values[field]
    const [start, end] = chosenField.current
      ? [input.selectionStart ?? 0, input.selectionEnd ?? 0]
      : [value.length, value.length]
    const changed = value.slice(0, start) + text + value.slice(end)
    if (changed.length > MAX_LENGTHS[field]) {
      return
    }
    // The cursor can only be moved when the new text is in the field
    flushSync(() => change({ [field]: changed }))
    input.focus()
    input.setSelectionRange(start + text.length, start + text.length)
  }

  const save = () =>
    startTransition(async () => {
      const result = await submitTemplate(
        id,
        values,
        isEnabled,
        getDeviceTimeZone()
      )
      setError(result?.error ?? null)
    })

  return {
    isEnabled,
    setIsEnabled,
    values,
    unknown,
    preview: {
      title: fillTemplate(values.title, sampleValues[event]),
      body: fillTemplate(values.body, sampleValues[event]),
    },
    error,
    isPending,
    isDefault: isSameTemplate(values, startTexts[event]),
    canSave:
      !unknown.title &&
      !unknown.body &&
      values.title.trim() !== '' &&
      values.body.trim() !== '' &&
      values.name.trim() !== '' &&
      targetIds?.length !== 0 &&
      (event !== 'article' || hasSource(values)) &&
      (id === null || hasChanges),
    titleRef,
    bodyRef,
    change,
    changeEvent,
    choose: (field: keyof Template) => {
      chosenField.current = field
    },
    insert,
    reset: () => change(startTexts[event]),
    save,
  }
}
