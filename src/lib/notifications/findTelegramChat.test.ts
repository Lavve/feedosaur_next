import { expect, it } from 'vitest'
import { getLatestChat } from '@/lib/notifications/findTelegramChat'

const rex = { id: 7, first_name: 'Rex' }
const nest = { id: -100123, title: 'The nest' }

it('chooses the latest chat, whatever happened in it', () => {
  expect(getLatestChat([{ message: { chat: rex } }])).toEqual({
    id: '7',
    name: 'Rex',
  })
  expect(
    getLatestChat([
      { message: { chat: rex } },
      { my_chat_member: { chat: nest } },
      {},
    ])
  ).toEqual({ id: '-100123', name: 'The nest' })
  expect(getLatestChat([])).toBeNull()
})
