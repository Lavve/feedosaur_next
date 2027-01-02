import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { submitAi } from '@/app/(app)/settings/ai/actions'
import { useNotify } from '@/hooks/useNotify'
import { fetchAiModels, testAi } from '@/lib/api/client'
import type { AiService, SavedAi } from '@/types/ai'
import { isOwnService } from '@/utils/aiServices'

export const useAiForm = (saved: SavedAi | null) => {
  const t = useTranslations('ai')
  const { showSuccess } = useNotify()
  const [isSaving, startSaving] = useTransition()
  const [isFinding, startFinding] = useTransition()
  const [isTesting, startTesting] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [service, setService] = useState(saved?.service ?? null)
  const [url, setUrl] = useState(saved?.url ?? '')
  const [key, setKey] = useState('')
  const [model, setModel] = useState(saved?.model ?? '')
  const [models, setModels] = useState<string[] | null>(null)

  const isSameAddress = service === saved?.service && url.trim() === saved?.url
  const hasSavedKey = isSameAddress && saved.hasKey
  const isOwn = service !== null && isOwnService(service)
  const hasAddress = !isOwn || url.trim() !== ''
  const hasKey = isOwn || key.trim() !== '' || hasSavedKey
  const canFind = service !== null && hasAddress && hasKey
  const canTest = canFind && model.trim() !== ''
  const hasChanges =
    !isSameAddress || key.trim() !== '' || model.trim() !== saved?.model

  const changeService = (newService: AiService) => {
    const isSaved = newService === saved?.service
    setService(newService)
    setUrl(isSaved ? saved.url : '')
    setModel(isSaved ? saved.model : '')
    setKey('')
    setModels(null)
    setError(null)
  }

  const changeUrl = (newUrl: string) => {
    setUrl(newUrl)
    setModels(null)
  }

  const getDraft = () => service && { service, url, key, model }

  const save = () =>
    startSaving(async () => {
      const draft = getDraft()
      if (!draft) {
        return
      }
      const result = await submitAi(draft)
      setError(result.error)
      if (!result.error) {
        showSuccess(t('saved'))
      }
    })

  const find = () =>
    startFinding(async () => {
      const draft = getDraft()
      if (!draft) {
        return
      }
      const result = await fetchAiModels(draft).catch(() => ({
        error: t('requestErrors.unknown'),
      }))
      setError(result.error)
      if ('models' in result) {
        setModels(result.models)
      }
    })

  const test = () =>
    startTesting(async () => {
      const draft = getDraft()
      if (!draft) {
        return
      }
      const result = await testAi(draft).catch(() => ({
        error: t('requestErrors.unknown'),
      }))
      setError(result.error)
      if ('answer' in result) {
        showSuccess(t('testWorked', { answer: result.answer }))
      }
    })

  return {
    service,
    url,
    key,
    model,
    models,
    error,
    hasSavedKey,
    isSaving,
    isFinding,
    isTesting,
    canFind,
    canTest,
    canSave: canTest && hasChanges,
    changeService,
    changeUrl,
    changeKey: setKey,
    changeModel: setModel,
    save,
    find,
    test,
  }
}
