'use client'

import { Box, Button, CircularProgress, List } from '@mui/material'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import ArticleRow from '@/components/articles/ArticleRow'
import ArticleStepButtons from '@/components/articles/ArticleStepButtons'
import ArticleToolbar from '@/components/articles/ArticleToolbar'
import EmptyArticles from '@/components/articles/EmptyArticles'
import NewArticlesButton from '@/components/articles/NewArticlesButton'
import ReadAllDialog from '@/components/articles/ReadAllDialog'
import ShortcutsDialog from '@/components/articles/ShortcutsDialog'
import SummaryDialog from '@/components/articles/SummaryDialog'
import { useArticleActions } from '@/hooks/articles/useArticleActions'
import { useArticleContents } from '@/hooks/articles/useArticleContents'
import { useArticlePages } from '@/hooks/articles/useArticlePages'
import { useArticleShortcuts } from '@/hooks/articles/useArticleShortcuts'
import { useArticleSummaries } from '@/hooks/articles/useArticleSummaries'
import { useCheckArticles } from '@/hooks/articles/useCheckArticles'
import { useHeardArticle } from '@/hooks/articles/useHeardArticle'
import { useKeepList, useKeptList } from '@/hooks/articles/useKeptList'
import { useListDensity } from '@/hooks/articles/useListDensity'
import { useLoadMoreAhead } from '@/hooks/articles/useLoadMoreAhead'
import { useLoadMoreOnScroll } from '@/hooks/articles/useLoadMoreOnScroll'
import { useNewArticles } from '@/hooks/articles/useNewArticles'
import { useOpenArticle } from '@/hooks/articles/useOpenArticle'
import { useOpenChosen } from '@/hooks/articles/useOpenChosen'
import { useReadAll } from '@/hooks/articles/useReadAll'
import { useReadOnScroll } from '@/hooks/articles/useReadOnScroll'
import { useReadUnlessSound } from '@/hooks/articles/useReadUnlessSound'
import { useReloadArticles } from '@/hooks/articles/useReloadArticles'
import type { ArticleListProps } from '@/types/components'
import { getsNewArticles } from '@/utils/articleQuery'
import { makeRoomForStepButtons } from '@/utils/makeRoomForStepButtons'

const ArticleList = ({
  hasFeeds,
  query,
  initialPage,
  loadedAt: pageLoadedAt,
  swipe,
  buttons,
  asksBeforeSummary,
  initialDensity,
  stepButtons,
  stepButtonsPosition,
  isSmooth,
  marksReadOnScroll = false,
  header,
}: ArticleListProps) => {
  const t = useTranslations('articles')
  const router = useRouter()
  const kept = useKeptList(query)
  const loadedAt = kept?.loadedAt ?? pageLoadedAt
  const isOutdated = kept !== null && kept.pageLoadedAt !== pageLoadedAt
  const {
    articles,
    setArticles,
    changeArticle,
    loadMore,
    endCursor,
    hasMore,
    allowMore,
    hasFailed,
  } = useArticlePages(query, kept ?? initialPage)
  useCheckArticles(isOutdated, query, articles, setArticles)
  useHeardArticle(changeArticle)
  const { density, changeDensity } = useListDensity(initialDensity)
  const contents = useArticleContents(articles, kept?.contents, isOutdated)
  const actions = useArticleActions(changeArticle)
  const { toggleRead, toggleSaved } = actions
  const { markRead, markManyRead } = useReadUnlessSound(
    articles,
    contents,
    actions.markManyRead
  )
  const {
    listRef,
    openId,
    jump,
    openArticle,
    open,
    show,
    toggle,
    close,
    move,
    switchDensity,
  } = useOpenArticle({
    articles,
    initialOpenId: kept?.openId ?? null,
    markRead,
    isSmooth,
    density,
    changeDensity,
  })
  const summary = useArticleSummaries(asksBeforeSummary, show, changeArticle)
  // In an expanded list, texts that load later would push the article away
  const isSteady =
    density !== 'expanded' || articles.every(({ id }) => contents[id])
  useOpenChosen(query.view === 'search' && isSteady, articles, open)
  useKeepList(listRef, {
    query,
    articles,
    endCursor,
    hasMore,
    contents,
    // In an expanded list there is always one, also at the top
    openId: density === 'expanded' ? null : openId,
    loadedAt,
    pageLoadedAt,
  })
  useReadOnScroll({
    isOn: marksReadOnScroll,
    listRef,
    articles,
    jump,
    isSmooth,
    density,
    onRead: markManyRead,
  })
  const canReadAll =
    getsNewArticles(query) && articles.some(({ isRead }) => !isRead)
  const isExpanded = density === 'expanded' && articles.length > 0
  const hasSpaceAtEnd =
    openId !== null || isExpanded || (marksReadOnScroll && articles.length > 0)
  const readAll = useReadAll(query, loadedAt, articles, setArticles)
  const { missedCount, countNew } = useNewArticles({
    query,
    loadedAt,
    articles,
    endCursor,
    isKept: kept !== null,
    onMoreAtEnd: allowMore,
  })
  const { reload, isReloading } = useReloadArticles(countNew)
  const endRef = useLoadMoreOnScroll(loadMore)
  useLoadMoreAhead(articles, openId, loadMore)
  const { isHelpOpen, closeHelp } = useArticleShortcuts({
    openArticle,
    close,
    move,
    toggleRead,
    toggleSaved,
    reload: getsNewArticles(query) ? reload : undefined,
  })

  return (
    <>
      {header && (
        <ArticleToolbar
          query={query}
          header={header}
          jump={jump}
          isSmooth={isSmooth}
          density={density}
          onChangeDensity={switchDensity}
          canReadAll={canReadAll}
          onReadAll={readAll.ask}
          isReloading={isReloading}
          onReload={reload}
        />
      )}
      {articles.length === 0 ? (
        <EmptyArticles
          query={query}
          hasFeeds={hasFeeds}
          newCount={missedCount}
          onShowNew={() => router.refresh()}
        />
      ) : (
        <NewArticlesButton
          count={missedCount}
          onClick={() => router.refresh()}
        />
      )}
      <List
        ref={listRef}
        component='div'
        disablePadding
        sx={{
          maxWidth: 800,
          mx: 'auto',
          ...(stepButtons !== 'off' &&
            makeRoomForStepButtons(
              stepButtonsPosition,
              stepButtons === 'touch'
            )),
        }}
      >
        {articles.map(article => (
          <ArticleRow
            key={article.id}
            article={article}
            swipe={swipe}
            buttons={buttons}
            density={density}
            isOpen={article.id === openId}
            content={contents[article.id]}
            summary={summary.summaries[article.id] ?? null}
            showsCategory={
              query.category === null && query.subscriptionId === null
            }
            onToggle={toggle}
            onToggleRead={toggleRead}
            onToggleSaved={toggleSaved}
            onToggleSummary={summary.toggleSummary}
          />
        ))}
      </List>
      <Box
        ref={endRef}
        sx={{
          textAlign: 'center',
          py: 3,
          minHeight: hasSpaceAtEnd ? '100dvh' : undefined,
        }}
      >
        {!hasMore && articles.length > 0 && (
          <NewArticlesButton
            count={missedCount}
            onClick={() => router.refresh()}
            isRepeated
          />
        )}
        {hasMore &&
          (hasFailed ? (
            <Button onClick={loadMore}>{t('loadMore')}</Button>
          ) : (
            <CircularProgress size={24} aria-label={t('loadingMore')} />
          ))}
      </Box>
      {stepButtons !== 'off' && (openArticle || isExpanded) && (
        <ArticleStepButtons
          position={stepButtonsPosition}
          isTouchOnly={stepButtons === 'touch'}
          hasPrevious={!!openArticle && openArticle !== articles[0]}
          hasNext={openArticle !== articles.at(-1)}
          onMove={move}
        />
      )}
      <ReadAllDialog
        isOpen={readAll.isAsking}
        onCancel={readAll.cancel}
        onConfirm={readAll.confirm}
      />
      <SummaryDialog
        isOpen={summary.isAsking}
        onCancel={summary.cancel}
        onConfirm={summary.confirm}
      />
      <ShortcutsDialog open={isHelpOpen} onClose={closeHelp} />
    </>
  )
}

export default ArticleList
