import { InfoOutlined } from '@mui/icons-material'
import { Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import SettingGroup from '@/components/settings/SettingGroup'

const FACTS = ['sent', 'cost', 'key', 'own'] as const

const AiFacts = () => {
  const t = useTranslations('ai')

  return (
    <SettingGroup
      icon={<InfoOutlined />}
      iconColor='info'
      title={t('goodToKnow')}
    >
      <Stack component='ul' sx={{ gap: 1, m: 0, pl: 2.5 }}>
        {FACTS.map(fact => (
          <Typography key={fact} component='li' variant='body2'>
            {t(`facts.${fact}`)}
          </Typography>
        ))}
      </Stack>
    </SettingGroup>
  )
}

export default AiFacts
