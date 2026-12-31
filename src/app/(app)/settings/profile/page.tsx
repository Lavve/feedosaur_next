import {
  LockOutlined,
  PersonOutlined,
  PhonelinkLockOutlined,
} from '@mui/icons-material'
import { Button, Stack } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import DeviceList from '@/components/profile/DeviceList'
import PasswordForm from '@/components/profile/PasswordForm'
import ProfileForm from '@/components/profile/ProfileForm'
import SettingGroup from '@/components/settings/SettingGroup'
import TwoStepStatus from '@/components/twoStep/TwoStepStatus'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { getDevices, requireUser } from '@/lib/auth/session'
import { getTwoStepStatus } from '@/lib/db/twoStepLogin'

export const generateMetadata = createPageTitle('profile.title')

const ProfilePage = async () => {
  const user = await requireUser()
  const t = await getTranslations('profile')
  const tTwoStep = await getTranslations('twoStep')
  const twoStep = getTwoStepStatus(user.id)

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
        <SettingGroup
          icon={<PhonelinkLockOutlined />}
          title={tTwoStep('title')}
        >
          <TwoStepStatus status={twoStep} />
          <Button
            href={ROUTES.twoStep}
            variant='outlined'
            sx={{ alignSelf: 'flex-end' }}
          >
            {tTwoStep(twoStep ? 'manage' : 'turnOn')}
          </Button>
        </SettingGroup>
        <DeviceList devices={await getDevices(user.id)} now={Date.now()} />
      </Stack>
    </PageContent>
  )
}

export default ProfilePage
