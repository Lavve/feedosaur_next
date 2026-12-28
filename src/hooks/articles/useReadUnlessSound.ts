import { useCallback, useEffect, useRef } from 'react'
import { useHeard } from '@/providers/PlayerProvider'
import type { Article, ArticleContents } from '@/types/articles'

/** Leaves articles with sound unread, if the user wants to hear them first. */
export const useReadUnlessSound = (
  articles: Article[],
  contents: ArticleContents,
  onRead: (articles: Article[]) => void
) => {
  const { keepsUnread } = useHeard()
  /** Read before their content was loaded, so nobody knows if they have sound. */
  const waiting = useRef(new Set<number>())
  const latest = useRef(contents)
  latest.current = contents

  const markManyRead = useCallback(
    (read: Article[]) => {
      const silent = read.filter(({ id }) => {
        const content = latest.current[id]
        if (keepsUnread && !content) {
          waiting.current.add(id)
          return false
        }
        return (
          !keepsUnread ||
          !content.attachments.some(({ kind }) => kind === 'audio')
        )
      })
      if (silent.length > 0) {
        onRead(silent)
      }
    },
    [keepsUnread, onRead]
  )

  useEffect(() => {
    const loaded = articles.filter(
      ({ id }) => contents[id] && waiting.current.delete(id)
    )
    const unread = loaded.filter(({ isRead }) => !isRead)
    if (unread.length > 0) {
      markManyRead(unread)
    }
  }, [articles, contents, markManyRead])

  const markRead = useCallback(
    (article: Article) => {
      if (!article.isRead) {
        markManyRead([article])
      }
    },
    [markManyRead]
  )

  return { markRead, markManyRead }
}
