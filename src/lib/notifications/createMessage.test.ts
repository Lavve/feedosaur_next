import { describe, expect, it } from 'vitest'
import { MESSAGE_MAX_BYTES } from '@/constants/notifications'
import { DEFAULT_USER_SETTINGS } from '@/constants/userSettings'
import { createMessage } from '@/lib/notifications/createMessage'
import { createRequest } from '@/lib/notifications/createRequest'
import type { FilterDetails, TargetKind } from '@/types/notifications'

const TEMPLATE = { title: '%filter%: %count%', body: '%articles%' }

const createFacts = (
  titles: string[],
  url = 'https://example.com/a'
): FilterDetails => ({
  event: 'filter',
  filterName: 'Eggs',
  articles: titles.map(title => ({
    title,
    url,
    feed: 'Nest',
    category: null,
    date: 0,
  })),
})

const CONTEXT = { unread: 3, appUrl: 'https://rss.example.com', time: 0 }

const create = (kind: TargetKind, facts: FilterDetails, template = TEMPLATE) =>
  createMessage(
    facts,
    CONTEXT,
    { kind, locale: 'en', dateStyle: DEFAULT_USER_SETTINGS, timeZone: null },
    template
  )

describe('createMessage', () => {
  it('does not let a title become a link or a mention', () => {
    const facts = createFacts(['<!channel> [x](https://example.org)'])
    expect(create('slack', facts).body).toBe(
      '• <https://example.com/a|&lt;!channel&gt; [x](https://example.org)>'
    )
    expect(create('discord', facts).body).toContain('\\<!channel\\> \\[x\\]')
  })

  it('does not fill in variables that are in a title', () => {
    const facts = createFacts(['100 %count% eggs'])
    expect(create('ntfy', facts).body).toContain('100 %count% eggs')
  })

  it('lists fewer articles instead of cutting a link', () => {
    const url = `https://example.com/${'long'.repeat(100)}`
    const facts = createFacts(Array(12).fill('Egg'), url)
    const { body } = create('discord', facts)
    expect(Buffer.byteLength(body)).toBeLessThanOrEqual(
      MESSAGE_MAX_BYTES.discord
    )
    const lines = body.split('\n')
    expect(lines.at(-1)).toBe(`… and ${12 - (lines.length - 1)} more`)
    expect(lines.at(-2)).toBe(`• [Egg](<${url}>)`)
  })
})

describe('createRequest', () => {
  it('sends to the root of ntfy, with the topic in the text', () => {
    const message = create('ntfy', createFacts(['Egg']))
    expect(
      createRequest('ntfy', 'https://:token@example.com/sub/my-topic/', message)
    ).toMatchObject({
      url: 'https://:token@example.com/sub',
      body: { topic: 'my-topic', title: 'Eggs: 1' },
    })
  })
})
