import { KeyOutlined } from '@mui/icons-material'
import { Button, Link, Typography } from '@mui/material'
import { getLocale, getTranslations } from 'next-intl/server'
import ApiDocsLink from '@/components/apiKeys/ApiDocsLink'
import ApiKeyList from '@/components/apiKeys/ApiKeyList'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import PageSection from '@/components/ui/PageSection'
import { EXTENSION_URL } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getApiKeys } from '@/lib/db/apiKeys'
import { sortByName } from '@/utils/sortByName'

export const generateMetadata = createPageTitle('apiKeys.title')

const ApiKeysPage = async () => {
  const user = await requireUser()
  const t = await getTranslations('apiKeys')
  const keys = sortByName(getApiKeys(user.id), await getLocale())

  return (
    <PageContent>
      <PageHeader title={t('title')} />
      <Typography variant='body2' color='secondary'>
        {t.rich('help', {
          extension: text => (
            <Link
              component='a'
              href={EXTENSION_URL}
              target='_blank'
              rel='noopener noreferrer'
            >
              {text}
            </Link>
          ),
          link: text => <ApiDocsLink>{text}</ApiDocsLink>,
        })}
      </Typography>
      <PageSection
        icon={<KeyOutlined />}
        title={t('keys')}
        text={keys.length === 0 && t('empty')}
        action={
          <Button href={ROUTES.newApiKey} variant='outlined'>
            {t('newTitle')}
          </Button>
        }
      >
        {keys.length > 0 && <ApiKeyList apiKeys={keys} />}
      </PageSection>
    </PageContent>
  )
}

export default ApiKeysPage
