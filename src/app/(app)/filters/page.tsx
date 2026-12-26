import Add from '@mui/icons-material/Add'
import { Button, List, Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import FilterRow from '@/components/filters/FilterRow'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getFilters } from '@/lib/db/filters'

export const generateMetadata = createPageTitle('filters.title')

const FiltersPage = async () => {
  const user = await requireUser()
  const t = await getTranslations('filters')
  const filters = getFilters(user.id)
  return (
    <PageContent>
      <PageHeader title={t('title')} backHref={ROUTES.feeds}>
        <Button
          component={NextLink}
          href={ROUTES.newFilter}
          variant='contained'
          startIcon={<Add />}
        >
          {t('create')}
        </Button>
      </PageHeader>
      {filters.length === 0 && (
        <Typography color='secondary'>{t('empty')}</Typography>
      )}
      <List disablePadding>
        {filters.map(filter => (
          <FilterRow key={filter.id} filter={filter} />
        ))}
      </List>
    </PageContent>
  )
}

export default FiltersPage
