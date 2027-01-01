import type { NotificationMessage, TargetKind } from '@/types/notifications'

const DISCORD_SUPPRESS_EMBEDS = 1 << 2

/** ntfy takes JSON at its root, with the topic in the text. */
const createNtfyRequest = (
  address: string,
  { title, body, link }: NotificationMessage
) => {
  const url = new URL(address)
  const parts = url.pathname.replace(/\/+$/, '').split('/')
  const topic = decodeURIComponent(parts.pop() ?? '')
  url.pathname = parts.join('/')
  url.search = ''
  return {
    url: url.href, // ntfy writes a text of its own when there is none
    body: { topic, title, message: body || title, click: link },
  }
}

/** Marking the title by its position leaves nothing in the texts to escape. */
const createTelegramRequest = (
  address: string,
  { title, body }: NotificationMessage
) => {
  const url = new URL(address)
  const chatId = url.searchParams.get('chat_id')
  url.search = ''
  return {
    url: url.href,
    body: {
      chat_id: chatId,
      text: `${title}\n${body}`,
      entities: [{ type: 'bold', offset: 0, length: title.length }],
      link_preview_options: { is_disabled: true },
    },
  }
}

export const createRequest = (
  kind: Exclude<TargetKind, 'device'>,
  url: string,
  message: NotificationMessage
): { url: string; body: unknown } => {
  const { title, body, data } = message
  switch (kind) {
    case 'ntfy':
      return createNtfyRequest(url, message)
    case 'telegram':
      return createTelegramRequest(url, message)
    case 'discord':
      return {
        url,
        body: {
          content: `**${title}**\n${body}`,
          allowed_mentions: { parse: [] },
          flags: DISCORD_SUPPRESS_EMBEDS,
        },
      }
    case 'slack':
      return {
        url,
        body: {
          text: `*${title}*\n${body}`,
          unfurl_links: false,
          unfurl_media: false,
        },
      }
    case 'webhook':
      return { url, body: { ...data, title, text: body } }
  }
}
