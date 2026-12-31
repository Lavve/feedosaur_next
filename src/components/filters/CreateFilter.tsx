import { FilterAltOutlined } from '@mui/icons-material'
import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import SettingGroup from '@/components/settings/SettingGroup'
import { ROUTES } from '@/constants/routes'
import type { CreateFilterProps } from '@/types/components'

const CreateFilter = ({ from, id }: CreateFilterProps) => {
  const t = useTranslations('filters')

  return (
    <SettingGroup
      icon={<FilterAltOutlined />}
      title={t('title')}
      text={t('createHelp')}
      action={
        <Button variant='outlined' href={`${ROUTES.newFilter}?${from}=${id}`}>
          {t('createFrom')}
        </Button>
      }
    />
  )
}

export default CreateFilter
