import { Divider } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import SignOutButton from '@/components/auth/SignOutButton'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import DeviceList from '@/components/profile/DeviceList'
import PasswordForm from '@/components/profile/PasswordForm'
import ProfileForm from '@/components/profile/ProfileForm'
import { createPageTitle } from '@/i18n/pageTitle'
import { getDevices, requireUser } from '@/lib/auth/session'

export const generateMetadata = createPageTitle('profile.title')

const ProfilePage = async () => {
  const user = await requireUser()
  const t = await getTranslations('profile')

  return (
    <PageContent>
      <PageHeader title={t('title')}>
        <SignOutButton />
      </PageHeader>
      <ProfileForm user={user} />
      <Divider />
      <PasswordForm email={user.email} />
      <Divider />
      <DeviceList devices={await getDevices(user.id)} now={Date.now()} />
    </PageContent>
  )
}

export default ProfilePage
