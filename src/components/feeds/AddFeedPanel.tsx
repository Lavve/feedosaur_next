'use client'

import { Alert, Button, Stack, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import AddFeedForm from '@/components/feeds/AddFeedForm'
import SettingGroup from '@/components/settings/SettingGroup'
import { useFindFeeds } from '@/hooks/feeds/useFindFeeds'
import type { AddFeedPanelProps } from '@/types/components'

const AddFeedPanel = ({
  categories,
  canFetchArticles,
  sharedAddress,
}: AddFeedPanelProps) => {
  const t = useTranslations('feeds')
  const { state, formAction, isPending, address, handleAddressChange } =
    useFindFeeds(sharedAddress)

  return (
    <Stack spacing={2}>
      <form action={formAction} noValidate>
        <SettingGroup>
          <Stack direction='row' spacing={1} sx={{ alignItems: 'center' }}>
            <TextField
              name='address'
              label={t('findAddress')}
              placeholder='example.com'
              type='url'
              autoComplete='off'
              autoFocus={!sharedAddress}
              fullWidth
              value={address}
              onChange={handleAddressChange}
              slotProps={{
                htmlInput: { autoCapitalize: 'none', spellCheck: false },
              }}
            />
            <Button
              type='submit'
              variant={state.candidates ? 'outlined' : 'contained'}
              aria-label={t('findFeeds')}
              sx={{ flexShrink: 0 }}
              loading={isPending}
              disabled={!address.trim() || address.trim() === state.address}
            >
              {t('find')}
            </Button>
          </Stack>
        </SettingGroup>
      </form>
      {state.error && !isPending && (
        <Alert severity='error'>{state.error}</Alert>
      )}
      {state.candidates && !isPending && (
        <AddFeedForm
          key={state.candidates.map(({ url }) => url).join()}
          candidates={state.candidates}
          categories={categories}
          canFetchArticles={canFetchArticles}
        />
      )}
    </Stack>
  )
}

export default AddFeedPanel
