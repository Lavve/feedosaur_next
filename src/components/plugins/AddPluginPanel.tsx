'use client'

import { Alert, Button, Stack, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import InstallPlugin from '@/components/plugins/InstallPlugin'
import SettingGroup from '@/components/settings/SettingGroup'
import { useFindPlugin } from '@/hooks/plugins/useFindPlugin'

const AddPluginPanel = () => {
  const t = useTranslations('plugins')
  const { state, formAction, isPending, address, handleAddressChange } =
    useFindPlugin()

  return (
    <Stack spacing={2}>
      <form action={formAction} noValidate>
        <SettingGroup>
          <Stack direction='row' spacing={1} sx={{ alignItems: 'center' }}>
            <TextField
              name='address'
              label={t('address')}
              placeholder='https://github.com/name/repository'
              type='url'
              autoComplete='off'
              autoFocus
              fullWidth
              value={address}
              onChange={handleAddressChange}
              slotProps={{
                htmlInput: { autoCapitalize: 'none', spellCheck: false },
              }}
            />
            <Button
              type='submit'
              variant={state.preview ? 'outlined' : 'contained'}
              loading={isPending}
              disabled={!address.trim()}
              aria-label={t('findNamed')}
              sx={{ flexShrink: 0 }}
            >
              {t('find')}
            </Button>
          </Stack>
        </SettingGroup>
      </form>
      {state.error && !isPending && (
        <Alert severity='error'>{state.error}</Alert>
      )}
      {state.preview && !isPending && <InstallPlugin preview={state.preview} />}
    </Stack>
  )
}

export default AddPluginPanel
