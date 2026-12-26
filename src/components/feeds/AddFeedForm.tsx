'use client'

import {
  Alert,
  Autocomplete,
  Button,
  RadioGroup,
  Stack,
  TextField,
} from '@mui/material'
import FeedCandidateOption from '@/components/feeds/FeedCandidateOption'
import { useAddFeed } from '@/hooks/feeds/useAddFeed'
import type { AddFeedFormProps } from '@/types/components'

const AddFeedForm = ({ candidates, categories }: AddFeedFormProps) => {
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
      <RadioGroup aria-label='Feeds' value={url} onChange={handleUrlChange}>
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
                label='Category'
                helperText='Choose one, or write a new name. You can leave it empty.'
              />
            )}
          />
          <Button type='submit' variant='contained' loading={isPending}>
            Add feed
          </Button>
        </>
      )}
    </Stack>
  )
}

export default AddFeedForm
