import { Link, Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import ApiFields from '@/components/apiDocs/ApiFields'
import ApiGroup from '@/components/apiDocs/ApiGroup'
import CodeText from '@/components/apiDocs/CodeText'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { API_ERRORS } from '@/constants/api'
import { API_ROUTES, ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { getApiDocs } from '@/lib/api/getApiDocs'
import { OPEN_API } from '@/lib/api/openApi'
import { requireUser } from '@/lib/auth/session'

export const generateMetadata = createPageTitle('apiKeys.docs.title')

const ERRORS = Object.entries(API_ERRORS).map(([name, error]) => ({
  name,
  type: String(error.status),
  text: error.message,
  isRequired: false,
}))

const ApiDocsPage = async () => {
  await requireUser()
  const t = await getTranslations('apiKeys.docs')

  return (
    <PageContent>
      <PageHeader title={t('title')} backHref={ROUTES.apiKeys} />
      <Typography variant='body2' color='secondary'>
        {t.rich('help', {
          link: text => (
            <Link component='a' href={API_ROUTES.openApi} target='_blank'>
              {text}
            </Link>
          ),
        })}
      </Typography>
      <Typography variant='body2' lang='en'>
        <CodeText text={OPEN_API.info.description} />
      </Typography>
      {getApiDocs().map(group => (
        <ApiGroup key={group.name} group={group} />
      ))}
      <ApiFields title={t('errors')} fields={ERRORS} />
    </PageContent>
  )
}

export default ApiDocsPage
