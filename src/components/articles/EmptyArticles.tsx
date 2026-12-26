import { Button, Stack, Typography } from '@mui/material'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'
import type { EmptyArticlesProps } from '@/types/components'

const getTexts = ({ query, hasFeeds }: EmptyArticlesProps) => {
  if (query.view === 'saved') {
    return ['Nothing in the nest', 'Articles that you save end up here.']
  }
  if (!hasFeeds) {
    return ['Feedosaur is hungry', 'Add a feed to get something to read.']
  }
  return query.view === 'unread'
    ? ['All eaten. Feedosaur is full.', 'New articles show up here.']
    : ['Nothing here yet', 'The feeds have no articles.']
}

const EmptyArticles = (props: EmptyArticlesProps) => {
  const [title, text] = getTexts(props)
  return (
    <Stack spacing={1} sx={{ alignItems: 'center', textAlign: 'center', p: 8 }}>
      <Typography variant='h6' component='p'>
        {title}
      </Typography>
      <Typography color='secondary'>{text}</Typography>
      {!props.hasFeeds && props.query.view !== 'saved' && (
        <Button component={NextLink} href={ROUTES.addFeed} variant='contained'>
          Add feed
        </Button>
      )}
    </Stack>
  )
}

export default EmptyArticles
