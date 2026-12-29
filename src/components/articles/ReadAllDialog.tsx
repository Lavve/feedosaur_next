import { useTranslations } from 'next-intl'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import type { ReadAllDialogProps } from '@/types/components'

const ReadAllDialog = (props: ReadAllDialogProps) => {
  const t = useTranslations('articles')

  return (
    <ConfirmDialog
      {...props}
      title={t('readAllTitle')}
      text={t('readAllText')}
      confirmLabel={t('readAllConfirm')}
      isDanger={false}
    />
  )
}

export default ReadAllDialog
