import { Star } from '@mui/icons-material'
import { Box, ButtonBase, ListItem, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import ArticleBody from '@/components/articles/ArticleBody'
import ArticleButton from '@/components/articles/ArticleButton'
import ArticleCategory from '@/components/articles/ArticleCategory'
import ArticleImage from '@/components/articles/ArticleImage'
import ArticleLine from '@/components/articles/ArticleLine'
import FeedIcon from '@/components/feeds/FeedIcon'
import PluginSlot from '@/components/plugins/PluginSlot'
import RelativeTime from '@/components/ui/RelativeTime'
import SwipeArea from '@/components/ui/SwipeArea'
import { useSwipeActions } from '@/hooks/articles/useSwipeActions'
import type { ArticleRowProps } from '@/types/components'

/** A small button with an icon. */
const CORNER_SIZE = 'calc(1.125rem + 10px)'

const ArticleRow = ({
  article,
  swipe,
  buttons,
  density,
  isOpen,
  content,
  summary,
  showsCategory,
  onToggle,
  onToggleRead,
  onToggleSaved,
  onToggleSummary,
}: ArticleRowProps) => {
  const t = useTranslations('articles')
  const tCommon = useTranslations('common')
  const swipeSides = useSwipeActions({
    article,
    swipe,
    onToggleRead,
    onToggleSaved,
  })
  const {
    title,
    language,
    author,
    feedTitle,
    feedIcon,
    category,
    url,
    imageUrl,
    excerpt,
    sortAt,
    isRead,
    isSaved,
  } = article
  const isExpanded = density === 'expanded'
  const isFull = isOpen || isExpanded
  const isLine = density === 'compact' && !isOpen
  const corner =
    isLine || (buttons.corner === 'open' && !url) ? 'nothing' : buttons.corner
  const isDetailed = density === 'detailed' && !isOpen

  return (
    <ListItem
      component='article'
      data-article-id={article.id}
      divider
      disablePadding
      sx={{
        display: 'block',
        backgroundColor: isOpen ? 'background.paper' : 'background.default',
        pb: isOpen ? 0 : undefined,
        transition: theme => theme.transitions.create('background-color'),
        '@media (hover: hover)': {
          '&:hover': {
            backgroundColor: isFull
              ? undefined
              : 'color-mix(in srgb, var(--mui-palette-primary-main) 6%, transparent)',
          },
        },
      }}
    >
      <SwipeArea {...swipeSides}>
        <Box sx={{ position: 'relative' }}>
          <ButtonBase
            onClick={() => onToggle(article)}
            aria-expanded={isExpanded ? undefined : isOpen}
            sx={{
              width: '100%',
              display: 'flex',
              gap: 1.5,
              px: 2,
              py: isLine ? { xs: 1.5, sm: 1 } : 1.5,
              textAlign: 'left',
            }}
          >
            {imageUrl && !isFull && !isLine && (
              <ArticleImage src={imageUrl} isLarge={isDetailed} />
            )}
            {isLine ? (
              <ArticleLine article={article} />
            ) : (
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    ...(corner !== 'nothing' && {
                      minHeight: CORNER_SIZE,
                      pr: `calc(${CORNER_SIZE} + 8px)`,
                    }),
                  }}
                >
                  <Typography
                    component='h2'
                    lang={language}
                    color={isRead && !isOpen ? 'secondary' : 'textPrimary'}
                    sx={{
                      fontWeight: isRead && !isFull ? 400 : 600,
                      fontSize: isFull ? '1.375rem' : '1.125rem',
                      lineHeight: 1.3,
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {title}
                  </Typography>
                </Box>
                <Typography
                  variant='caption'
                  color='secondary'
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.75,
                    mt: 0.25,
                  }}
                >
                  {isSaved && corner !== 'save' && (
                    <Star
                      titleAccess={tCommon('saved')}
                      color='primary'
                      sx={{ fontSize: 16 }}
                    />
                  )}
                  <FeedIcon src={feedIcon} title={feedTitle} />
                  <span>
                    {feedTitle}
                    {showsCategory && (
                      <ArticleCategory value={category} separator=' · ' />
                    )}
                    {' · '}
                    <RelativeTime time={sortAt} />
                    <PluginSlot
                      name='articleMeta'
                      article={article}
                      separator=' · '
                    />
                  </span>
                  {isFull && author && (
                    <Box
                      component='span'
                      sx={{
                        ml: 'auto',
                        pl: 1,
                        maxWidth: '50%',
                        flexShrink: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {t('by', { author })}
                    </Box>
                  )}
                </Typography>
                {isDetailed && excerpt && (
                  <Typography
                    lang={language}
                    variant='body2'
                    color='secondary'
                    sx={{
                      mt: 0.75,
                      display: '-webkit-box',
                      WebkitBoxOrient: 'vertical',
                      WebkitLineClamp: 3,
                      overflow: 'hidden',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {excerpt}
                  </Typography>
                )}
              </Box>
            )}
          </ButtonBase>
          {corner !== 'nothing' && (
            <Box
              sx={{
                position: 'absolute',
                top: 12,
                right: 16,
                height: CORNER_SIZE,
                display: 'flex',
              }}
            >
              <ArticleButton
                action={corner}
                article={article}
                summary={summary}
                noSummary={content?.noSummary ?? null}
                iconSize='inherit'
                isOpen={isOpen}
                onToggleRead={onToggleRead}
                onToggleSaved={onToggleSaved}
                onToggleSummary={onToggleSummary}
              />
            </Box>
          )}
        </Box>
      </SwipeArea>
      {isFull && (
        <ArticleBody
          article={article}
          isOpen={isOpen}
          content={content}
          summary={summary}
          buttons={buttons.below}
          onToggleRead={onToggleRead}
          onToggleSaved={onToggleSaved}
          onToggleSummary={onToggleSummary}
        />
      )}
    </ListItem>
  )
}

export default memo(ArticleRow)
