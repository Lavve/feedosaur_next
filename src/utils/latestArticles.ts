import type { LatestArticle } from '@/types/feeds'

const LATEST_ARTICLES = 3

/** Some feeds have the oldest first. Those without dates keep their order. */
export const getLatestArticles = (articles: LatestArticle[]) =>
  articles
    .toSorted((a, b) => (b.publishedAt ?? 0) - (a.publishedAt ?? 0))
    .slice(0, LATEST_ARTICLES)
    .map(({ title, publishedAt }) => ({ title, publishedAt }))
