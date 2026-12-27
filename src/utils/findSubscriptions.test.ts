import { expect, it } from 'vitest'
import type { Subscription, SubscriptionGroup } from '@/types/feeds'
import { findSubscriptions } from '@/utils/findSubscriptions'

const createGroup = (
  name: string | null,
  titles: string[]
): SubscriptionGroup => ({
  category: name === null ? 'none' : name.length,
  name,
  color: null,
  icon: null,
  subscriptions: titles.map(
    (title, id): Subscription => ({
      id,
      title,
      feedUrl: `https://feeds.example.com/${encodeURIComponent(title)}`,
      siteUrl: `https://www.example.com/${id}/`,
      icon: null,
      status: 'ok',
      errorCode: null,
      failingSince: null,
      lastArticleAt: null,
      unreadCount: 0,
    })
  ),
})

const GROUPS = [
  createGroup('Dinosaurs', ['Dino Daily', 'Café Fossil']),
  createGroup(null, ['News from the swamp']),
]

const find = (query: string) =>
  findSubscriptions(GROUPS, query).flatMap(({ subscriptions }) =>
    subscriptions.map(({ title }) => title)
  )

it('shows everything until something is written', () => {
  expect(find('  ')).toHaveLength(3)
})

it('does not care about case, accents or the order of words', () => {
  expect(find('CAFE')).toEqual(['Café Fossil'])
  expect(find('daily dino')).toEqual(['Dino Daily'])
})

it('finds all feeds of a category', () => {
  expect(find('dinosaurs')).toEqual(['Dino Daily', 'Café Fossil'])
})

it('leaves out categories without a match', () => {
  expect(findSubscriptions(GROUPS, 'swamp')).toHaveLength(1)
  expect(findSubscriptions(GROUPS, '(')).toEqual([])
})

it('finds a feed by its address or its site, also when it is pasted', () => {
  expect(find('feeds.example.com/dino')).toEqual(['Dino Daily'])
  expect(find('http://example.com/1')).toEqual(['Café Fossil'])
  expect(find('https')).toEqual([])
})
