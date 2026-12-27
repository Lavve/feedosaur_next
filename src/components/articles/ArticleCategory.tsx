import { Box } from '@mui/material'
import CategoryIcon from '@/components/categories/CategoryIcon'
import { useCounts } from '@/providers/CountsProvider'
import type { ArticleCategoryProps } from '@/types/components'

const ArticleCategory = ({ value, separator }: ArticleCategoryProps) => {
  const { counts } = useCounts()
  const category = counts.categories.find(item => item.value === value)

  return (
    category?.name && (
      <>
        {separator}
        <Box
          component='span'
          title={category.name}
          sx={{ '& svg': { verticalAlign: '-0.2em' } }}
        >
          <CategoryIcon
            color={category.color}
            icon={category.icon}
            size='1.1em'
          />
          <Box
            component='span'
            sx={theme => ({
              ml: 0.5,
              [theme.breakpoints.down('sm')]: {
                position: 'absolute',
                width: '1px',
                height: '1px',
                overflow: 'hidden',
                clipPath: 'inset(50%)',
                whiteSpace: 'nowrap',
              },
            })}
          >
            {category.name}
          </Box>
        </Box>
      </>
    )
  )
}

export default ArticleCategory
