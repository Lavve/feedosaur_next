import type { Article } from '@/types/articles'

/** What the user has changed since the articles were asked for is kept. */
export const updateArticles = (
  current: Article[],
  asked: Article[],
  listed: Article[]
) => {
  const before = new Map(asked.map(article => [article.id, article]))
  const now = new Map(listed.map(article => [article.id, article]))
  return current.flatMap(article => {
    const old = before.get(article.id)
    const latest = now.get(article.id)
    if (!old) {
      return [article]
    }
    if (!latest) {
      return []
    }
    return [
      {
        ...latest,
        isRead: article.isRead === old.isRead ? latest.isRead : article.isRead,
        isSaved:
          article.isSaved === old.isSaved ? latest.isSaved : article.isSaved,
      },
    ]
  })
}
