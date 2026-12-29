import { Add } from '@mui/icons-material'
import { Button, Link, Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import ApiKeyList from '@/components/apiKeys/ApiKeyList'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { API_ROUTES, ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getApiKeys } from '@/lib/db/apiKeys'

export const generateMetadata = createPageTitle('apiKeys.title')

const ApiKeysPage = async () => {
  const user = await requireUser()
  const t = await getTranslations('apiKeys')
  const keys = getApiKeys(user.id)

  return (
    <PageContent>
      <PageHeader title={t('title')}>
        <Button href={ROUTES.newApiKey} variant='contained' startIcon={<Add />}>
          {t('add')}
        </Button>
      </PageHeader>
      <Typography variant='body2' color='secondary'>
        {t.rich('help', {
          link: text => (
            <Link component='a' href={API_ROUTES.openApi} target='_blank'>
              {text}
            </Link>
          ),
        })}
      </Typography>
      {keys.length > 0 ? (
        <ApiKeyList apiKeys={keys} />
      ) : (
        <Typography>{t('empty')}</Typography>
      )}
    </PageContent>
  )
}

export default ApiKeysPage
