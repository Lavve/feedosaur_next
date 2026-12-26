'use client'

import UploadFile from '@mui/icons-material/UploadFile'
import { Alert, Button, Stack, Typography } from '@mui/material'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'
import { useImportFeeds } from '@/hooks/feeds/useImportFeeds'

const ImportForm = () => {
  const { state, isPending, inputRef, chooseFile, handleFileChange } =
    useImportFeeds()
  const { error, result } = state
  return (
    <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
      <Typography color='secondary'>
        Export your feeds as an OPML file from the other reader and choose the
        file here. Categories come along, and feeds that you already have are
        left as they are.
      </Typography>
      <input
        ref={inputRef}
        type='file'
        aria-label='OPML file'
        accept='.opml,.xml,text/xml,text/x-opml'
        hidden
        onChange={handleFileChange}
      />
      <Button
        onClick={chooseFile}
        loading={isPending}
        loadingPosition='start'
        variant='contained'
        startIcon={<UploadFile />}
      >
        Choose file
      </Button>
      {error && <Alert severity='error'>{error}</Alert>}
      {result && (
        <>
          <Alert severity='success'>
            Added {result.added} feeds.
            {result.existing > 0 && ` You already had ${result.existing}.`}
            {result.invalid > 0 &&
              ` ${result.invalid} had no valid address and were left out.`}
          </Alert>
          <Button component={NextLink} href={ROUTES.feeds}>
            Show feeds
          </Button>
        </>
      )}
    </Stack>
  )
}

export default ImportForm
