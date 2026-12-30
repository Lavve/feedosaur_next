import { useTranslations } from 'next-intl'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import type { MakeAdminDialogProps } from '@/types/components'

const MakeAdminDialog = ({ name, ...dialog }: MakeAdminDialogProps) => {
  const t = useTranslations('users')

  return (
    <ConfirmDialog
      {...dialog}
      title={t('makeAdminTitle', { name })}
      text={t('makeAdminText', { name })}
      confirmLabel={t('makeAdmin')}
      isDanger={false}
    />
  )
}

export default MakeAdminDialog
