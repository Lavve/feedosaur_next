import { TELEGRAM_API, TELEGRAM_MAX_BYTES } from '@/constants/notifications'
import { requestUrl } from '@/lib/feeds/request'
import type { TelegramChat } from '@/types/notifications'

type Chat = {
  id: number
  title?: string
  first_name?: string
  last_name?: string
  username?: string
}

type Update = Partial<
  Record<'message' | 'channel_post' | 'my_chat_member', { chat: Chat }>
>

const getChatName = ({ id, title, first_name, last_name, username }: Chat) =>
  title ||
  [first_name, last_name].filter(Boolean).join(' ') ||
  username ||
  String(id)

/** The last one that has written to the bot, or added it to a group. */
export const getLatestChat = (updates: Update[]): TelegramChat | null => {
  const chat = updates
    .map(
      ({ message, channel_post, my_chat_member }) =>
        (message ?? channel_post ?? my_chat_member)?.chat
    )
    .findLast(found => found !== undefined)
  return chat ? { id: String(chat.id), name: getChatName(chat) } : null
}

export const findTelegramChat = async (token: string) => {
  const answer = await requestUrl(`${TELEGRAM_API}/bot${token}/getUpdates`, {
    maxBytes: TELEGRAM_MAX_BYTES,
  })
  const { result } = JSON.parse(answer?.body.toString('utf8') ?? '{}')
  return getLatestChat(Array.isArray(result) ? result : [])
}
