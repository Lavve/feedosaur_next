import { LockOutlined, PersonOutlined } from '@mui/icons-material'
import { Stack } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import DeviceList from '@/components/profile/DeviceList'
import PasswordForm from '@/components/profile/PasswordForm'
import ProfileForm from '@/components/profile/ProfileForm'
import SettingGroup from '@/components/settings/SettingGroup'
import { createPageTitle } from '@/i18n/pageTitle'
import { getDevices, requireUser } from '@/lib/auth/session'

export const generateMetadata = createPageTitle('profile.title')

const ProfilePage = async () => {
  const user = await requireUser()
  const t = await getTranslations('profile')

  return (
    <PageContent>
      <PageHeader title={t('title')} />
      <Stack sx={{ gap: 4 }}>
        <SettingGroup icon={<PersonOutlined />} title={t('account')}>
          <ProfileForm user={user} />
        </SettingGroup>
        <SettingGroup icon={<LockOutlined />} title={t('password')}>
          <PasswordForm email={user.email} />
        </SettingGroup>
        <DeviceList devices={await getDevices(user.id)} now={Date.now()} />
      </Stack>
    </PageContent>
  )
}

export default ProfilePage
