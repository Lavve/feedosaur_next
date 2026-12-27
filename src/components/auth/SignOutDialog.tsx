import { useTranslations } from 'next-intl'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import type { SignOutDialogProps } from '@/types/components'

const SignOutDialog = (props: SignOutDialogProps) => {
  const t = useTranslations('auth')

  return (
    <ConfirmDialog
      {...props}
      title={t('signOutTitle')}
      text={t('signOutText')}
      confirmLabel={t('signOut')}
      isDanger={false}
    />
  )
}

export default SignOutDialog
