import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { findChat } from '@/app/(app)/settings/notifications/actions'
import type { TargetFieldsProps } from '@/types/components'

export const useFindChat = ({ fields, onChange }: TargetFieldsProps) => {
  const t = useTranslations('notifications')
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [chatName, setChatName] = useState<string | null>(null)

  const find = () =>
    startTransition(async () => {
      const result = await findChat(fields.token)
      if ('error' in result) {
        setError(result.error)
        return
      }
      setError(null)
      setChatName(result.name)
      onChange({ chatId: result.id })
    })

  const getChatText = () => {
    if (!fields.chatId) {
      return t('chatMissing')
    }
    return chatName ? t('chatFound', { name: chatName }) : t('chatChosen')
  }

  return { chatText: getChatText(), error, isPending, find }
}
