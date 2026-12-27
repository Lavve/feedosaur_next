import { Paper, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useFilterPreview } from '@/hooks/filters/useFilterPreview'
import type { FilterPreviewListProps } from '@/types/components'

const FilterPreviewList = ({ draft, isComplete }: FilterPreviewListProps) => {
  const t = useTranslations('filters')
  const preview = useFilterPreview(draft, isComplete)

  return (
    <Paper variant='outlined' sx={{ p: 2, minHeight: 56 }} aria-live='polite'>
      {preview ? (
        <Stack spacing={1}>
          <Typography
            color={preview.count > 0 ? 'primary' : 'secondary'}
            sx={{ fontWeight: 600 }}
          >
            {t('matches', { count: preview.count, total: preview.total })}
          </Typography>
          {preview.latest.map(({ id, title, feedTitle }) => (
            <div key={id}>
              <Typography variant='body2' noWrap>
                {title}
              </Typography>
              <Typography variant='caption' color='secondary' noWrap>
                {feedTitle}
              </Typography>
            </div>
          ))}
          {preview.count > preview.latest.length && (
            <Typography variant='body2' color='secondary'>
              {t('andMore', { count: preview.count - preview.latest.length })}
            </Typography>
          )}
        </Stack>
      ) : (
        <Typography color='secondary'>{t('previewHelp')}</Typography>
      )}
    </Paper>
  )
}

export default FilterPreviewList
