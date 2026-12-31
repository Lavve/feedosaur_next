import { StorageOutlined } from '@mui/icons-material'
import { Button, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import StorageRow from '@/components/statistics/StorageRow'
import PageSection from '@/components/ui/PageSection'
import RelativeTime from '@/components/ui/RelativeTime'
import { ROUTES } from '@/constants/routes'
import { STORAGE_PARTS } from '@/constants/statistics'
import { useSizeText } from '@/hooks/useSizeText'
import type { StorageSectionProps } from '@/types/components'

const StorageSection = ({ use, backups }: StorageSectionProps) => {
  const t = useTranslations('statistics')
  const formatSize = useSizeText()
  const total = use
    ? STORAGE_PARTS.reduce((sum, part) => sum + use.parts[part], 0)
    : 0

  return (
    <PageSection
      icon={<StorageOutlined />}
      title={t('storage')}
      action={
        <Button href={ROUTES.cleanup} variant='outlined' sx={{ flexShrink: 0 }}>
          {t('cleanup')}
        </Button>
      }
      text={
        use
          ? t.rich('measured', {
              time: () => <RelativeTime time={use.measuredAt} isLong />,
            })
          : t('notMeasured')
      }
    >
      {(use || backups.count > 0) && (
        <>
          {use && (
            <Stack
              component='ul'
              spacing={1.5}
              sx={{ my: 2, p: 0, listStyle: 'none' }}
            >
              {STORAGE_PARTS.map(part => (
                <StorageRow
                  key={part}
                  label={t(`parts.${part}`)}
                  size={formatSize(use.parts[part])}
                  share={use.parts[part] / total}
                />
              ))}
            </Stack>
          )}
          {backups.count > 0 && (
            <Typography variant='body2'>
              {t('backups', {
                count: backups.count,
                size: formatSize(backups.bytes),
              })}
            </Typography>
          )}
        </>
      )}
    </PageSection>
  )
}

export default StorageSection
