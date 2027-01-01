import { describe, expect, it } from 'vitest'
import {
  findEarlierStep,
  findStepToReplace,
  getLevel,
} from '@/utils/historySteps'

const toSteps = (urls: string[]) =>
  urls.map(url => ({ url: `https://rss.example.com${url}`, isLoaded: true }))

const findEarlier = (urls: string[], page: string) =>
  findEarlierStep(toSteps(urls), urls.length - 1, page)

const findReplaced = (urls: string[], page: string) =>
  findStepToReplace(toSteps(urls), urls.length - 1, page)

it('knows how deep a page is', () => {
  const levels = Object.entries({
    '/login': -1,
    '/': 0,
    '/?category=3': 0,
    '/settings': 1,
    '/settings/reading': 1,
    '/feeds/import': 1,
    '/feeds/suggestions?from=addFeed': 1,
    '/feeds/suggestions/hidden': 2,
    '/?view=all&feed=3': 2,
    '/feeds/3': 2,
    '/settings/users/3': 2,
  })
  for (const [address, level] of levels) {
    expect(getLevel(address), address).toBe(level)
  }
})

describe('findEarlierStep', () => {
  it('finds the list that a page was opened from, with its search', () => {
    expect(findEarlier(['/', '/feeds?find=egg', '/feeds/3'], '/feeds')).toBe(1)
    expect(
      findEarlier(['/feeds', '/?view=all&feed=3', '/feeds/3'], '/feeds')
    ).toBe(0)
  })

  it('finds another list, when the page was opened from there', () => {
    expect(findEarlier(['/', '/feeds', '/categories/3'], '/categories')).toBe(1)
    expect(
      findEarlier(['/feeds', '/settings/statistics', '/feeds/3'], '/feeds')
    ).toBe(1)
  })

  it('goes back from the suggestions to where they were opened', () => {
    const steps = ['/feeds', '/feeds/add', '/feeds/suggestions?from=addFeed']
    expect(findEarlier(steps, '/feeds/add')).toBe(1)
    expect(
      findEarlier(
        [...steps, '/feeds/suggestions/hidden?from=addFeed'],
        '/feeds/suggestions?from=addFeed'
      )
    ).toBe(2)
  })

  it('does not skip another part of the app', () => {
    expect(
      findEarlier(
        ['/categories', '/feeds', '/feeds/3', '/categories/3'],
        '/categories'
      )
    ).toBeNull()
    expect(findEarlier(['/feeds', '/', '/feeds/3'], '/feeds')).toBeNull()
  })

  it('does not go to a page that has to be loaded again', () => {
    const steps = toSteps(['/feeds', '/feeds/3'])
    steps[0].isLoaded = false
    expect(findEarlierStep(steps, 1, '/feeds')).toBeNull()
  })
})

describe('findStepToReplace', () => {
  it('adds a step from the articles, and replaces one from the menus', () => {
    expect(findReplaced(['/'], '/feeds')).toBeNull()
    expect(findReplaced(['/', '/feeds'], '/settings')).toBe(1)
  })

  it('takes away the pages that were opened from the menus', () => {
    expect(findReplaced(['/', '/feeds', '/feeds/3'], '/settings')).toBe(1)
    expect(findReplaced(['/login', '/', '/feeds', '/feeds/3'], '/')).toBe(1)
  })
})
