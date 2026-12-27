import { List, Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import CategoryRow from '@/components/categories/CategoryRow'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getCategories } from '@/lib/db/categories'

export const generateMetadata = createPageTitle('categories.title')

const CategoriesPage = async () => {
  const user = await requireUser()
  const t = await getTranslations('categories')
  const categories = getCategories(user.id)

  return (
    <>
      {categories.length === 0 && (
        <Typography color='secondary'>{t('empty')}</Typography>
      )}
      <List disablePadding>
        {categories.map(category => (
          <CategoryRow key={category.id} category={category} />
        ))}
      </List>
    </>
  )
}

export default CategoriesPage
