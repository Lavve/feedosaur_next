import Add from '@mui/icons-material/Add'
import { Button, List, Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import CategoryRow from '@/components/categories/CategoryRow'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getCategories } from '@/lib/db/categories'

export const generateMetadata = createPageTitle('categories.title')

const CategoriesPage = async () => {
  const user = await requireUser()
  const t = await getTranslations('categories')
  const categories = getCategories(user.id)
  return (
    <PageContent>
      <PageHeader title={t('title')} backHref={ROUTES.feeds}>
        <Button
          href={ROUTES.newCategory}
          variant='contained'
          startIcon={<Add />}
        >
          {t('create')}
        </Button>
      </PageHeader>
      {categories.length === 0 && (
        <Typography color='secondary'>{t('empty')}</Typography>
      )}
      <List disablePadding>
        {categories.map(category => (
          <CategoryRow key={category.id} category={category} />
        ))}
      </List>
    </PageContent>
  )
}

export default CategoriesPage
