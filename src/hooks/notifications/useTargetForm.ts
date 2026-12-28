import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import {
  submitTarget,
  testTarget,
} from '@/app/(app)/settings/notifications/actions'
import { useNotify } from '@/hooks/useNotify'
import type { TargetFormProps } from '@/types/components'
import type { TargetFields, TargetKind } from '@/types/notifications'
import { getTargetProblem } from '@/utils/targetDraft'
import { joinTargetUrl, splitTargetUrl } from '@/utils/targetUrl'

export const useTargetForm = ({ id, draft }: TargetFormProps) => {
  const t = useTranslations('notifications')
  const { showSuccess } = useNotify()
  const [isSaving, startSaving] = useTransition()
  const [isTesting, startTesting] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [testedUrl, setTestedUrl] = useState<string | null>(null)
  const [kind, setKind] = useState(draft.kind)
  const [name, setName] = useState(draft.name)
  const [fields, setFields] = useState(() =>
    splitTargetUrl(draft.kind, draft.url)
  )

  const values = { name, kind, url: joinTargetUrl(kind, fields) }
  const isComplete =
    values.url !== '' && getTargetProblem(kind, values.url) === null
  const hasChanges = name !== draft.name || values.url !== draft.url

  const changeKind = (newKind: TargetKind) => {
    // A name that the user has written is kept
    if (name === '' || name === t(`kinds.${kind}`)) {
      setName(t(`kinds.${newKind}`))
    }
    setKind(newKind)
    setError(null)
  }

  const save = () =>
    startSaving(async () => {
      const result = await submitTarget(
        id,
        values,
        window.location.origin,
        testedUrl === values.url
      )
      // Nothing comes back when it is saved, since the page changes
      setError(result?.error ?? null)
    })

  const test = () =>
    startTesting(async () => {
      const result = await testTarget(id, values, window.location.origin)
      setError(result.error)
      if (!result.error) {
        setTestedUrl(values.url)
        showSuccess(t('testSent'))
      }
    })

  return {
    kind,
    name,
    fields,
    error,
    isSaving,
    isTesting,
    canSave: isComplete && name.trim() !== '' && (id === null || hasChanges),
    canTest: isComplete,
    isSaved: id !== null && values.url === draft.url,
    changeKind,
    changeName: setName,
    changeFields: (changes: Partial<TargetFields>) =>
      setFields(current => ({ ...current, ...changes })),
    save,
    test,
  }
}
