import ArticleSearchField from '@/components/articles/ArticleSearchField'
import type { ChildrenProps } from '@/types/components'

/** The field is here and not in the page, so that it stays while results load. */
const SearchLayout = ({ children }: ChildrenProps) => (
  <>
    <ArticleSearchField />
    {children}
  </>
)

export default SearchLayout
