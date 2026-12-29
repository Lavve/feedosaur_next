import { OpenInNew, Star } from '@mui/icons-material'
import {
  Box,
  ButtonBase,
  IconButton,
  ListItem,
  Typography,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import ArticleBody from '@/components/articles/ArticleBody'
import ArticleCategory from '@/components/articles/ArticleCategory'
import ArticleImage from '@/components/articles/ArticleImage'
import ArticleLine from '@/components/articles/ArticleLine'
import FeedIcon from '@/components/feeds/FeedIcon'
import PluginSlot from '@/components/plugins/PluginSlot'
import RelativeTime from '@/components/ui/RelativeTime'
import SwipeArea from '@/components/ui/SwipeArea'
import { useSwipeActions } from '@/hooks/articles/useSwipeActions'
import type { ArticleRowProps } from '@/types/components'

const ArticleRow = ({
  article,
  swipe,
  density,
  isOpen,
  content,
  showsCategory,
  onToggle,
  onToggleRead,
  onToggleSaved,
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
  const isDetailed = density === 'detailed' && !isOpen

  return (
    <ListItem
      component='article'
      data-article-id={article.id}
      divider
      disablePadding
      sx={{
        display: 'block',
        backgroundColor: isOpen ? 'background.paper' : undefined,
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
                  gap: 1,
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Typography
                  component='h2'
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
                {url && (
                  <IconButton
                    href={url}
                    target='_blank'
                    rel='noopener noreferrer'
                    size='small'
                    color='primary'
                    aria-label={t('open')}
                  >
                    <OpenInNew sx={{ fontSize: 'inherit' }} />
                  </IconButton>
                )}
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
                {isSaved && (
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
      </SwipeArea>
      {isFull && (
        <ArticleBody
          article={article}
          content={content}
          onToggleRead={onToggleRead}
          onToggleSaved={onToggleSaved}
        />
      )}
    </ListItem>
  )
}

export default memo(ArticleRow)
