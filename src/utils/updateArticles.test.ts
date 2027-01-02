import { expect, it } from 'vitest'
import type { Article } from '@/types/articles'
import { updateArticles } from '@/utils/updateArticles'

const createArticle = (id: number, change: Partial<Article> = {}): Article => ({
  id,
  title: `Fossil ${id}`,
  url: null,
  author: null,
  feedTitle: 'Bones',
  subscriptionId: 1,
  language: '',
  feedIcon: null,
  category: null,
  imageUrl: null,
  excerpt: null,
  sortAt: id,
  isRead: false,
  isSaved: false,
  hasSummary: false,
  pluginData: {},
  ...change,
})

it('removes what is gone, but keeps what was loaded or read meanwhile', () => {
  const asked = [createArticle(1), createArticle(2), createArticle(3)]
  const current = [
    createArticle(1),
    createArticle(2, { isRead: true }),
    createArticle(3),
    createArticle(4),
  ]
  const listed = [
    createArticle(2, { feedTitle: 'Skulls' }),
    createArticle(3, { isRead: true }),
  ]
  expect(updateArticles(current, asked, listed)).toEqual([
    createArticle(2, { feedTitle: 'Skulls', isRead: true }),
    createArticle(3, { isRead: true }),
    createArticle(4),
  ])
})
