import { DevicesOutlined } from '@mui/icons-material'
import { Chip } from '@mui/material'
import { useTranslations } from 'next-intl'

const ThisDeviceChip = () => {
  const t = useTranslations('settings')

  return (
    <Chip
      size='small'
      variant='outlined'
      color='warning'
      icon={<DevicesOutlined />}
      label={t('thisDevice')}
      sx={{ flexShrink: 0, pl: 1, pr: 0.25, gap: 0.5 }}
    />
  )
}

export default ThisDeviceChip
