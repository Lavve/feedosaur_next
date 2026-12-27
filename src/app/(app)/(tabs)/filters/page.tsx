import { List, Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import FilterRow from '@/components/filters/FilterRow'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getFilters } from '@/lib/db/filters'

export const generateMetadata = createPageTitle('filters.title')

const FiltersPage = async () => {
  const user = await requireUser()
  const t = await getTranslations('filters')
  const filters = getFilters(user.id)

  return (
    <>
      {filters.length === 0 && (
        <Typography color='secondary'>{t('empty')}</Typography>
      )}
      <List disablePadding>
        {filters.map(filter => (
          <FilterRow key={filter.id} filter={filter} />
        ))}
      </List>
    </>
  )
}

export default FiltersPage
