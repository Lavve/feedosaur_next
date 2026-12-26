'use client'

import { Box, Button, CircularProgress, List } from '@mui/material'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import ArticleRow from '@/components/articles/ArticleRow'
import ArticleToolbar from '@/components/articles/ArticleToolbar'
import EmptyArticles from '@/components/articles/EmptyArticles'
import NewArticlesButton from '@/components/articles/NewArticlesButton'
import ShortcutsDialog from '@/components/articles/ShortcutsDialog'
import { useArticleActions } from '@/hooks/articles/useArticleActions'
import { useArticleContents } from '@/hooks/articles/useArticleContents'
import { useArticlePages } from '@/hooks/articles/useArticlePages'
import { useArticleShortcuts } from '@/hooks/articles/useArticleShortcuts'
import { useFetchNewArticles } from '@/hooks/articles/useFetchNewArticles'
import { useLoadMoreOnScroll } from '@/hooks/articles/useLoadMoreOnScroll'
import { useNewArticleCount } from '@/hooks/articles/useNewArticleCount'
import { useOpenArticle } from '@/hooks/articles/useOpenArticle'
import { useReadAll } from '@/hooks/articles/useReadAll'
import type { ArticleListProps } from '@/types/components'

const ArticleList = ({
  hasFeeds,
  query,
  initialPage,
  loadedAt,
  header,
}: ArticleListProps) => {
  const t = useTranslations('articles')
  const router = useRouter()
  const { articles, setArticles, changeArticle, loadMore, hasMore, hasFailed } =
    useArticlePages(query, initialPage)
  const contents = useArticleContents(articles)
  const { markRead, toggleRead, toggleSaved } = useArticleActions(changeArticle)
  const { openId, openArticle, toggle, move } = useOpenArticle(
    articles,
    markRead
  )
  const readAll = useReadAll(query, loadedAt, articles, setArticles)
  const { newCount, checkForNew } = useNewArticleCount(query, loadedAt)
  const { fetchNow, isFetching } = useFetchNewArticles(
    checkForNew,
    openId !== null
  )
  const endRef = useLoadMoreOnScroll(loadMore)
  const { isHelpOpen, closeHelp } = useArticleShortcuts({
    openArticle,
    move,
    toggleRead,
    toggleSaved,
    fetchNow: query.view === 'saved' ? undefined : fetchNow,
  })

  return (
    <>
      <ArticleToolbar
        query={query}
        header={header}
        canReadAll={articles.some(({ isRead }) => !isRead)}
        onReadAll={readAll}
        isFetching={isFetching}
        onFetchNow={fetchNow}
      />
      <NewArticlesButton count={newCount} onClick={() => router.refresh()} />
      {articles.length === 0 && (
        <EmptyArticles query={query} hasFeeds={hasFeeds} />
      )}
      <List component='div' disablePadding sx={{ maxWidth: 800, mx: 'auto' }}>
        {articles.map(article => (
          <ArticleRow
            key={article.id}
            article={article}
            isOpen={article.id === openId}
            content={contents[article.id]}
            now={loadedAt}
            onToggle={toggle}
            onToggleRead={toggleRead}
            onToggleSaved={toggleSaved}
          />
        ))}
      </List>
      <Box
        ref={endRef}
        sx={{
          textAlign: 'center',
          py: 3,
          // Room for the last articles to reach the top when they are opened
          minHeight: openId === null ? undefined : '100dvh',
        }}
      >
        {hasMore &&
          (hasFailed ? (
            <Button onClick={loadMore}>{t('loadMore')}</Button>
          ) : (
            <CircularProgress size={24} aria-label={t('loadingMore')} />
          ))}
      </Box>
      <ShortcutsDialog open={isHelpOpen} onClose={closeHelp} />
    </>
  )
}

export default ArticleList
