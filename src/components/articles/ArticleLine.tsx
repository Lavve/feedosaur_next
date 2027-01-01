import { Star } from '@mui/icons-material'
import { Box, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import FeedIcon from '@/components/feeds/FeedIcon'
import RelativeTime from '@/components/ui/RelativeTime'
import type { ArticleLineProps } from '@/types/components'

const ArticleLine = ({ article }: ArticleLineProps) => {
  const t = useTranslations('common')
  const { title, language, feedTitle, feedIcon, sortAt, isRead, isSaved } =
    article

  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
      }}
    >
      <FeedIcon src={feedIcon} title={feedTitle} />
      <Typography
        component='h2'
        lang={language}
        noWrap
        color={isRead ? 'secondary' : 'textPrimary'}
        sx={{ flex: 1, fontWeight: isRead ? 400 : 600, lineHeight: 1.3 }}
      >
        {title}
      </Typography>
      {isSaved && (
        <Star
          titleAccess={t('saved')}
          color='primary'
          sx={{ fontSize: 16, flexShrink: 0 }}
        />
      )}
      <Typography
        variant='caption'
        color='secondary'
        noWrap
        sx={theme => ({
          maxWidth: 160,
          [theme.breakpoints.down('sm')]: {
            position: 'absolute',
            width: '1px',
            height: '1px',
            clipPath: 'inset(50%)',
          },
        })}
      >
        {feedTitle}
      </Typography>
      <Typography
        variant='caption'
        color='secondary'
        noWrap
        sx={{ flexShrink: 0 }}
      >
        <RelativeTime time={sortAt} />
      </Typography>
    </Box>
  )
}

export default memo(ArticleLine)
