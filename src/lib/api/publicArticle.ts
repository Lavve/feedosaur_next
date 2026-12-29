import { getArticleContents } from '@/lib/db/articleLists'
import type { Article, ArticleContent } from '@/types/articles'

const toPublicContent = ({
  html,
  attachments,
  audioPositions,
}: ArticleContent) => ({
  html,
  attachments: attachments.map(attachment => ({
    kind: attachment.kind,
    url: attachment.url,
    name: attachment.name,
    format: attachment.format,
    bytes: attachment.bytes,
    seconds: attachment.seconds,
    posterUrl: attachment.posterUrl,
    position:
      attachment.kind === 'audio'
        ? (audioPositions[attachment.url] ?? 0)
        : null,
  })),
})

const toPublicArticle = (article: Article) => ({
  id: article.id,
  title: article.title,
  url: article.url,
  author: article.author,
  excerpt: article.excerpt,
  imageUrl: article.imageUrl,
  publishedAt: new Date(article.sortAt).toISOString(),
  isRead: article.isRead,
  isSaved: article.isSaved,
  feed: { id: article.subscriptionId, title: article.feedTitle },
  categoryId: article.category === 'none' ? null : article.category,
})

export const toPublicArticles = (
  userId: number,
  articles: Article[],
  hasContent: boolean
) => {
  if (!hasContent) {
    return articles.map(toPublicArticle)
  }
  const contents = getArticleContents(
    userId,
    articles.map(({ id }) => id)
  )
  return articles.map(article => ({
    ...toPublicArticle(article),
    content: toPublicContent(contents[article.id]),
  }))
}
