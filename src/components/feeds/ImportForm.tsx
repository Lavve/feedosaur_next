'use client'

import { UploadFile } from '@mui/icons-material'
import { Alert, Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import SettingGroup from '@/components/settings/SettingGroup'
import { ROUTES } from '@/constants/routes'
import { useImportFeeds } from '@/hooks/feeds/useImportFeeds'

const ImportForm = () => {
  const t = useTranslations('feeds')
  const { state, isPending, inputRef, chooseFile, handleFileChange } =
    useImportFeeds()
  const { error, result } = state

  return (
    <SettingGroup
      icon={<UploadFile />}
      title={t('importTitle')}
      text={t('importHelp')}
      action={
        <>
          <input
            ref={inputRef}
            type='file'
            aria-label={t('opmlFile')}
            accept='.opml,.xml,text/xml,text/x-opml'
            hidden
            onChange={handleFileChange}
          />
          <Button onClick={chooseFile} loading={isPending} variant='outlined'>
            {t('chooseFile')}
          </Button>
        </>
      }
    >
      {(error || result) && (
        <>
          {error && <Alert severity='error'>{error}</Alert>}
          {result && (
            <Alert
              severity='success'
              action={
                <Button
                  color='inherit'
                  size='small'
                  href={ROUTES.feeds}
                  sx={{ whiteSpace: 'nowrap' }}
                >
                  {t('showFeeds')}
                </Button>
              }
            >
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
          )}
        </>
      )}
    </SettingGroup>
  )
}

export default ImportForm
