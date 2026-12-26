import { toFeedError } from '@/lib/feeds/errors'
import { fetchFeed } from '@/lib/feeds/fetchFeed'
import { parseFeed } from '@/lib/feeds/parseFeed'
import { createArticles } from '@/lib/feeds/pipeline'

const SHOWN_ARTICLES = 5

/** Shows what the worker would save. Returns false when the feed fails. */
export const checkFeed = async (url: string) => {
  try {
    const result = await fetchFeed(url, { etag: null, lastModified: null })
    if (result.status === 'unchanged') {
      return true
    }
    const feed = parseFeed(result.body)
    const articles = createArticles(feed, result.finalUrl)
    console.log(`${feed.title ?? 'No title'} (${articles.length} articles)`)
    for (const article of articles.slice(0, SHOWN_ARTICLES)) {
      const date = article.publishedAt
        ? new Date(article.publishedAt).toISOString().slice(0, 16)
        : 'no date'
      console.log(`
  ${article.title}
    ${date} · ${article.author ?? 'no author'}
    link:  ${article.url ?? 'none'}
    image: ${article.imageUrl ?? 'none'}
    text:  ${article.contentHtml?.length ?? 0} characters`)
    }
    return true
  } catch (cause) {
    const error = toFeedError(cause)
    console.error(`Failed: ${error.message} [${error.code}]`)
    if (error.code === 'unknown') {
      console.error(cause)
    }
    return false
  }
}
