import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import {
  submitTarget,
  testTarget,
} from '@/app/(app)/settings/notifications/actions'
import { usePushSupport } from '@/hooks/notifications/usePushSupport'
import { useNotify } from '@/hooks/useNotify'
import type { TargetFormProps } from '@/types/components'
import type { TargetFields, TargetKind } from '@/types/notifications'
import { getDeviceAddress } from '@/utils/devicePush'
import { getDeviceTimeZone } from '@/utils/deviceTimeZone'
import { getTargetProblem } from '@/utils/targetDraft'
import { joinTargetUrl, splitTargetUrl } from '@/utils/targetUrl'

export const useTargetForm = ({
  id,
  draft,
  isEnabled: wasEnabled,
  device,
}: TargetFormProps) => {
  const t = useTranslations('notifications')
  const { showSuccess } = useNotify()
  const pushSupport = usePushSupport()
  const [isSaving, startSaving] = useTransition()
  const [isTesting, startTesting] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [testedUrl, setTestedUrl] = useState<string | null>(null)
  const [isEnabled, setIsEnabled] = useState(wasEnabled)
  const [kind, setKind] = useState(draft.kind)
  const [name, setName] = useState(draft.name)
  const [fields, setFields] = useState(() =>
    splitTargetUrl(draft.kind ?? 'ntfy', draft.url)
  )

  const getDefaultName = (ofKind: TargetKind) =>
    ofKind === 'device' && device ? device.name : t(`kinds.${ofKind}`)

  const url = kind ? joinTargetUrl(kind, fields) : ''
  const isComplete =
    (kind !== null && url !== '' && getTargetProblem(kind, url) === null) ||
    (kind === 'device' && device !== undefined)
  const hasChanges =
    isEnabled !== wasEnabled || name !== draft.name || url !== draft.url

  const changeKind = (newKind: TargetKind) => {
    // A name that the user has written is kept
    if (name === '' || (kind && name === getDefaultName(kind))) {
      setName(getDefaultName(newKind))
    }
    if (kind === 'device' || newKind === 'device') {
      setFields(current => ({ ...current, url: '' }))
    }
    setKind(newKind)
    setError(null)
  }

  /** The user has to allow it in the browser the first time. */
  const findUrl = async () => {
    if (kind !== 'device' || url || !device) {
      return url
    }
    const address = await getDeviceAddress(device.publicKey).catch(cause => {
      console.warn('The browser did not turn on notifications', cause)
      return null
    })
    if (address) {
      setFields(current => ({ ...current, url: address }))
      return address
    }
    setError(
      t(
        Notification.permission === 'granted'
          ? 'errors.device'
          : 'errors.deviceBlocked'
      )
    )
    return null
  }

  const save = () =>
    startSaving(async () => {
      const foundUrl = await findUrl()
      if (!kind || foundUrl === null) {
        return
      }
      const result = await submitTarget(
        id,
        { name, kind, url: foundUrl },
        window.location.origin,
        testedUrl === foundUrl,
        isEnabled,
        getDeviceTimeZone()
      )
      // Nothing comes back when it is saved, since the page changes
      setError(result?.error ?? null)
    })

  const test = () =>
    startTesting(async () => {
      const foundUrl = await findUrl()
      if (!kind || foundUrl === null) {
        return
      }
      const result = await testTarget(
        id,
        { name, kind, url: foundUrl },
        window.location.origin
      )
      setError(result.error)
      if (!result.error) {
        setTestedUrl(foundUrl)
        showSuccess(t('testSent'))
      }
    })

  return {
    isEnabled,
    setIsEnabled,
    kind,
    name,
    fields,
    error,
    isSaving,
    isTesting,
    canSave: isComplete && name.trim() !== '' && (id === null || hasChanges),
    canTest: isComplete,
    isSaved: id !== null && url === draft.url,
    pushSupport,
    changeKind,
    changeName: setName,
    changeFields: (changes: Partial<TargetFields>) =>
      setFields(current => ({ ...current, ...changes })),
    save,
    test,
  }
}
