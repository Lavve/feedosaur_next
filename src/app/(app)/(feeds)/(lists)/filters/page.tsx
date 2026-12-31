import FilterList from '@/components/filters/FilterList'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getFilters } from '@/lib/db/filters'

export const generateMetadata = createPageTitle('filters.title')

const FiltersPage = async () => {
  const user = await requireUser()

  return <FilterList filters={getFilters(user.id)} />
}

export default FiltersPage
