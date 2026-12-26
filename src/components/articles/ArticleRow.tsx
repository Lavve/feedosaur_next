import MarkEmailRead from '@mui/icons-material/MarkEmailReadOutlined'
import MarkEmailUnread from '@mui/icons-material/MarkEmailUnreadOutlined'
import Star from '@mui/icons-material/Star'
import StarBorder from '@mui/icons-material/StarBorder'
import { Box, ButtonBase, ListItem, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import ArticleBody from '@/components/articles/ArticleBody'
import ArticleImage from '@/components/articles/ArticleImage'
import FeedIcon from '@/components/feeds/FeedIcon'
import PluginSlot from '@/components/plugins/PluginSlot'
import SwipeArea from '@/components/ui/SwipeArea'
import { useScrollToOpen } from '@/hooks/articles/useScrollToOpen'
import { useTimeText } from '@/hooks/useTimeText'
import type { ArticleRowProps } from '@/types/components'

const ArticleRow = ({
  article,
  isOpen,
  content,
  now,
  onToggle,
  onToggleRead,
  onToggleSaved,
}: ArticleRowProps) => {
  const t = useTranslations('articles')
  const tCommon = useTranslations('common')
  const { formatAge } = useTimeText()
  const rowRef = useScrollToOpen(isOpen)
  const {
    title,
    author,
    feedTitle,
    feedIcon,
    imageUrl,
    sortAt,
    isRead,
    isSaved,
  } = article
  return (
    <ListItem
      ref={rowRef}
      component='article'
      divider
      disablePadding
      sx={{
        display: 'block',
        backgroundColor: isOpen ? 'background.paper' : undefined,
        transition: theme => theme.transitions.create('background-color'),
        '@media (hover: hover)': {
          '&:hover': {
            backgroundColor: isOpen
              ? undefined
              : 'color-mix(in srgb, var(--mui-palette-primary-main) 6%, transparent)',
          },
        },
      }}
    >
      <SwipeArea
        onSwipeRight={() => onToggleRead(article)}
        onSwipeLeft={() => onToggleSaved(article)}
        rightIcon={isRead ? <MarkEmailUnread /> : <MarkEmailRead />}
        leftIcon={isSaved ? <StarBorder /> : <Star />}
      >
        <ButtonBase
          onClick={() => onToggle(article)}
          aria-expanded={isOpen}
          sx={{
            width: '100%',
            display: 'flex',
            gap: 1.5,
            px: 2,
            py: 1.5,
            textAlign: 'left',
          }}
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              component='h2'
              color={isRead && !isOpen ? 'secondary' : 'textPrimary'}
              sx={{
                fontWeight: isRead && !isOpen ? 400 : 600,
                fontSize: isOpen ? '1.375rem' : '1.125rem',
                lineHeight: 1.3,
                overflowWrap: 'anywhere',
              }}
            >
              {title}
            </Typography>
            <Typography
              variant='body2'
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
                {feedTitle} · {formatAge(sortAt, now)}
                <PluginSlot
                  name='articleMeta'
                  article={article}
                  separator=' · '
                />
              </span>
              {isOpen && author && (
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
          </Box>
          {imageUrl && !isOpen && <ArticleImage src={imageUrl} />}
        </ButtonBase>
      </SwipeArea>
      {isOpen && (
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
