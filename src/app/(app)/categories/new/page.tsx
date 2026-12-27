import { getTranslations } from 'next-intl/server'
import CategoryForm from '@/components/categories/CategoryForm'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getCategories, getCategoryFeeds } from '@/lib/db/categories'

export const generateMetadata = createPageTitle('categories.newTitle')

const NewCategoryPage = async () => {
  const user = await requireUser()
  const t = await getTranslations('categories')

  return (
    <PageContent>
      <PageHeader title={t('newTitle')} backHref={ROUTES.categories} />
      <CategoryForm
        id={null}
        draft={{ name: '', color: null, icon: null, subscriptionIds: [] }}
        feeds={getCategoryFeeds(user.id)}
        categories={getCategories(user.id)}
      />
    </PageContent>
  )
}

export default NewCategoryPage
