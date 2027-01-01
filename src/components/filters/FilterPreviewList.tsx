import { ArticleOutlined } from '@mui/icons-material'
import { Box, Button, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import SettingGroup from '@/components/settings/SettingGroup'
import { ROUTES } from '@/constants/routes'
import { useFilterPreview } from '@/hooks/filters/useFilterPreview'
import type { FilterPreviewListProps } from '@/types/components'

const FilterPreviewList = ({
  id,
  draft,
  isComplete,
  canShowAll,
}: FilterPreviewListProps) => {
  const t = useTranslations('filters')
  const preview = useFilterPreview(draft, isComplete)

  return (
    <div aria-live='polite'>
      <SettingGroup
        icon={<ArticleOutlined />}
        title={t('preview')}
        text={
          preview
            ? t('matches', { count: preview.count, total: preview.total })
            : t('previewHelp')
        }
        action={
          id !== null &&
          preview && (
            <Button
              variant='outlined'
              href={ROUTES.filterArticles(id)}
              disabled={!canShowAll || preview.count === 0}
            >
              {t('showAll', { count: preview.count })}
            </Button>
          )
        }
      >
        {preview && preview.count > 0 && (
          <>
            {id !== null && !canShowAll && (
              <Typography variant='body2' color='secondary'>
                {t('showAllHelp')}
              </Typography>
            )}
            {preview.latest.map(({ id, title, feedTitle }) => (
              <Box key={id}>
                <Typography variant='body2' noWrap>
                  {title}
                </Typography>
                <Typography variant='caption' color='secondary' noWrap>
                  {feedTitle}
                </Typography>
              </Box>
            ))}
            {preview.count > preview.latest.length && (
              <Typography variant='body2' color='secondary'>
                {t('andMore', { count: preview.count - preview.latest.length })}
              </Typography>
            )}
          </>
        )}
      </SettingGroup>
    </div>
  )
}

export default FilterPreviewList
