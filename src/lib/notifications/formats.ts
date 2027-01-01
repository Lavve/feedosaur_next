import type { TargetKind } from '@/types/notifications'

type Format = {
  /** Titles come from other sites, and must not become links or mentions. */
  clean: (text: string) => string
  link: (title: string, url: string) => string
}

const PLAIN: Format = {
  clean: text => text,
  link: (title, url) => `• ${title}\n${url}`,
}

const escapeSlack = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

export const FORMATS: Record<TargetKind, Format> = {
  // Links cannot be opened in the text
  device: { ...PLAIN, link: title => `• ${title}` },
  ntfy: PLAIN,
  telegram: PLAIN,
  webhook: PLAIN,
  discord: {
    clean: text => text.replace(/[\\*_~`|[\]<>#]/g, '\\$&'),
    link: (title, url) => `• [${title}](<${url}>)`,
  },
  slack: {
    clean: escapeSlack,
    link: (title, url) =>
      `• <${escapeSlack(url).replaceAll('|', '%7C')}|${title}>`,
  },
}
