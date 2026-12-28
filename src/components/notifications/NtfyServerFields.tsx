import { TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import PasswordField from '@/components/auth/PasswordField'
import SwitchSetting from '@/components/settings/SwitchSetting'
import { useNtfyServer } from '@/hooks/notifications/useNtfyServer'
import type { TargetFieldsProps } from '@/types/components'

const NtfyServerFields = (props: TargetFieldsProps) => {
  const t = useTranslations('notifications')
  const { fields, onChange } = props
  const { hasOwnServer, hasLogin, setOwnServer, setLogin } =
    useNtfyServer(props)

  return (
    <>
      <SwitchSetting
        label={t('ownServer')}
        help={t('ownServerHelp')}
        isOn={hasOwnServer}
        onChange={setOwnServer}
      />
      {hasOwnServer && (
        <>
          <TextField
            label={t('server')}
            placeholder='https://ntfy.example.com'
            autoComplete='off'
            value={fields.server}
            onChange={({ target }) => onChange({ server: target.value })}
            slotProps={{
              htmlInput: { autoCapitalize: 'none', spellCheck: false },
            }}
          />
          <SwitchSetting
            label={t('needsLogin')}
            help={t('needsLoginHelp')}
            isOn={hasLogin}
            onChange={setLogin}
          />
        </>
      )}
      {hasOwnServer && hasLogin && (
        <>
          <TextField
            label={t('username')}
            autoComplete='off'
            value={fields.username}
            onChange={({ target }) => onChange({ username: target.value })}
          />
          <PasswordField
            label={t('password')}
            autoComplete='new-password'
            value={fields.password}
            onChange={({ target }) => onChange({ password: target.value })}
          />
        </>
      )}
    </>
  )
}

export default NtfyServerFields
