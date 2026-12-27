import { SettingsBackupRestore } from '@mui/icons-material'
import { Button, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import StatSection from '@/components/statistics/StatSection'
import { ROUTES } from '@/constants/routes'
import { useSizeText } from '@/hooks/useSizeText'
import type { BackupsSectionProps } from '@/types/components'

const BackupsSection = ({ count, bytes, keptCount }: BackupsSectionProps) => {
  const t = useTranslations('statistics')
  const formatSize = useSizeText()

  return (
    <StatSection
      icon={<SettingsBackupRestore />}
      title={t('backups')}
      text={t('backupsHelp')}
    >
      <Typography variant='body2' sx={{ mt: 1.5 }}>
        {t('backupsCount', { count, size: formatSize(bytes) })}
      </Typography>
      <Typography variant='body2' color='secondary' sx={{ mt: 0.5 }}>
        {keptCount === null
          ? t('backupsAllKept')
          : t('backupsKept', { count: keptCount })}
      </Typography>
      <Button href={ROUTES.cleanup} sx={{ mt: 1, ml: -1 }}>
        {t('backupsChoose')}
      </Button>
    </StatSection>
  )
}

export default BackupsSection
