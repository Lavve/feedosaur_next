import { Box } from '@mui/material'
import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import CategoryForm from '@/components/categories/CategoryForm'
import RemoveCategory from '@/components/categories/RemoveCategory'
import CreateFilterButton from '@/components/filters/CreateFilterButton'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import {
  getCategories,
  getCategory,
  getCategoryFeeds,
} from '@/lib/db/categories'
import type { IdPageProps } from '@/types/components'

export const generateMetadata = createPageTitle('categories.editTitle')

const EditCategoryPage = async ({ params }: IdPageProps) => {
  const user = await requireUser()
  const t = await getTranslations('categories')
  const category = getCategory(user.id, Number((await params).id))
  if (!category) {
    redirect(ROUTES.categories)
  }
  const { id, name, color, icon } = category
  const feeds = getCategoryFeeds(user.id)

  return (
    <PageContent>
      <PageHeader title={t('editTitle')} backHref={ROUTES.categories} />
      <CategoryForm
        id={id}
        draft={{
          name,
          color,
          icon,
          subscriptionIds: feeds
            .filter(({ categoryId }) => categoryId === id)
            .map(feed => feed.id),
        }}
        feeds={feeds}
        categories={getCategories(user.id)}
      />
      <Box>
        <CreateFilterButton from='category' id={id} />
      </Box>
      <RemoveCategory category={category} />
    </PageContent>
  )
}

export default EditCategoryPage
