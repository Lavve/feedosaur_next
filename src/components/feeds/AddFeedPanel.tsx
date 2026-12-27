'use client'

import { Alert, Button, Stack, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import AddFeedForm from '@/components/feeds/AddFeedForm'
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
    <Stack spacing={3}>
      <Stack component='form' action={formAction} noValidate spacing={2}>
        <TextField
          name='address'
          label={t('address')}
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
          variant='contained'
          loading={isPending}
          disabled={!address.trim()}
        >
          {t('find')}
        </Button>
      </Stack>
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
