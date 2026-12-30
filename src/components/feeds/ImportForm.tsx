'use client'

import { UploadFile } from '@mui/icons-material'
import { Alert, Button, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import SectionHeading from '@/components/ui/SectionHeading'
import { ROUTES } from '@/constants/routes'
import { useImportFeeds } from '@/hooks/feeds/useImportFeeds'

const ImportForm = () => {
  const t = useTranslations('feeds')
  const { state, isPending, inputRef, chooseFile, handleFileChange } =
    useImportFeeds()
  const { error, result } = state

  return (
    <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
      <SectionHeading icon={<UploadFile />} title={t('importTitle')} />
      <Typography color='secondary'>{t('importHelp')}</Typography>
      <input
        ref={inputRef}
        type='file'
        aria-label={t('opmlFile')}
        accept='.opml,.xml,text/xml,text/x-opml'
        hidden
        onChange={handleFileChange}
      />
      <Button onClick={chooseFile} loading={isPending} variant='contained'>
        {t('chooseFile')}
      </Button>
      {error && <Alert severity='error'>{error}</Alert>}
      {result && (
        <>
          <Alert severity='success'>
            {[
              t('importAdded', { count: result.added }),
              result.existing > 0 &&
                t('importExisting', { count: result.existing }),
              result.invalid > 0 &&
                t('importInvalid', { count: result.invalid }),
            ]
              .filter(Boolean)
              .join(' ')}
          </Alert>
          <Button href={ROUTES.feeds}>{t('showFeeds')}</Button>
        </>
      )}
    </Stack>
  )
}

export default ImportForm
