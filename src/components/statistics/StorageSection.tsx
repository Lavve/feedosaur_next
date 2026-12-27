import { StorageOutlined } from '@mui/icons-material'
import { Button, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import StatSection from '@/components/statistics/StatSection'
import StorageRow from '@/components/statistics/StorageRow'
import RelativeTime from '@/components/ui/RelativeTime'
import { ROUTES } from '@/constants/routes'
import { STORAGE_PARTS } from '@/constants/statistics'
import { useSizeText } from '@/hooks/useSizeText'
import type { StorageSectionProps } from '@/types/components'

const StorageSection = ({ use }: StorageSectionProps) => {
  const t = useTranslations('statistics')
  const formatSize = useSizeText()
  const total = use
    ? STORAGE_PARTS.reduce((sum, part) => sum + use.parts[part], 0)
    : 0

  return (
    <StatSection
      icon={<StorageOutlined />}
      title={t('storage')}
      text={
        use
          ? t.rich('measured', {
              time: () => <RelativeTime time={use.measuredAt} isLong />,
            })
          : t('notMeasured')
      }
    >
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
      <Button href={ROUTES.cleanup} sx={{ mt: 1, ml: -1 }}>
        {t('cleanup')}
      </Button>
    </StatSection>
  )
}

export default StorageSection
