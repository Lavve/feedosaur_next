import { Box, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import RelativeTime from '@/components/ui/RelativeTime'
import type { LatestArticlesProps } from '@/types/components'

const LatestArticles = ({ articles }: LatestArticlesProps) => {
  const t = useTranslations('feeds')
  const headingId = useId()

  return (
    <>
      <Typography
        id={headingId}
        variant='body2'
        color='secondary'
        sx={{ mt: 1.5 }}
      >
        {t('latestArticles')}
      </Typography>
      <Box
        component='ul'
        aria-labelledby={headingId}
        sx={{ listStyle: 'none', m: 0, p: 0 }}
      >
        {articles.map(({ title, publishedAt }, index) => {
          const key = `${title}-${publishedAt}-${index}`

          return (
            <Box
              component='li'
              key={key}
              sx={{
                display: 'flex',
                alignItems: 'baseline',
                gap: 2,
                py: 1,
                borderTop: index > 0 ? 1 : 0,
                borderColor: 'divider',
              }}
            >
              <Typography
                variant='body2'
                sx={{
                  flex: 1,
                  minWidth: 0,
                  overflowWrap: 'anywhere',
                  display: '-webkit-box',
                  WebkitBoxOrient: 'vertical',
                  WebkitLineClamp: 2,
                  overflow: 'hidden',
                }}
              >
                {title}
              </Typography>
              {publishedAt !== null && (
                <Typography
                  variant='body2'
                  color='secondary'
                  sx={{ flexShrink: 0 }}
                >
                  <RelativeTime time={publishedAt} />
                </Typography>
              )}
            </Box>
          )
        })}
      </Box>
    </>
  )
}

export default LatestArticles
