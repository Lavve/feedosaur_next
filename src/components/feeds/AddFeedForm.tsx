'use client'

import {
  Alert,
  Autocomplete,
  Button,
  RadioGroup,
  Stack,
  TextField,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import FeedCandidateOption from '@/components/feeds/FeedCandidateOption'
import { useAddFeed } from '@/hooks/feeds/useAddFeed'
import type { AddFeedFormProps } from '@/types/components'

const AddFeedForm = ({ candidates, categories }: AddFeedFormProps) => {
  const t = useTranslations('feeds')
  const {
    state,
    formAction,
    isPending,
    url,
    handleUrlChange,
    category,
    handleCategoryChange,
  } = useAddFeed(candidates)
  return (
    <Stack component='form' action={formAction} spacing={2}>
      {state.error && <Alert severity='error'>{state.error}</Alert>}
      <input type='hidden' name='url' value={url} />
      <input type='hidden' name='category' value={category} />
      <RadioGroup
        aria-label={t('foundFeeds')}
        value={url}
        onChange={handleUrlChange}
      >
        {candidates.map(candidate => (
          <FeedCandidateOption
            key={candidate.url}
            candidate={candidate}
            isOnly={candidates.length === 1}
          />
        ))}
      </RadioGroup>
      {url && (
        <>
          <Autocomplete
            freeSolo
            options={categories}
            inputValue={category}
            onInputChange={handleCategoryChange}
            renderInput={params => (
              <TextField
                {...params}
                label={t('category')}
                helperText={t('categoryHelp')}
              />
            )}
          />
          <Button type='submit' variant='contained' loading={isPending}>
            {t('addFeed')}
          </Button>
        </>
      )}
    </Stack>
  )
}

export default AddFeedForm
