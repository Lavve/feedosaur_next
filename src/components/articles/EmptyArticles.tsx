import { Button, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import Logo from '@/components/ui/Logo'
import { ROUTES } from '@/constants/routes'
import type { EmptyArticlesProps } from '@/types/components'
import { hasShortWord } from '@/utils/hasShortWord'

const getKind = ({ query, hasFeeds }: EmptyArticlesProps) => {
  if (query.view === 'saved') {
    return 'saved'
  }
  if (query.view === 'search') {
    return query.search?.trim() ? 'notFound' : 'search'
  }
  if (!hasFeeds) {
    return 'noFeeds'
  }
  return query.view
}

const EmptyArticles = (props: EmptyArticlesProps) => {
  const t = useTranslations('articles.empty')
  const tFeeds = useTranslations('feeds')
  const kind = getKind(props)
  const hasNew = props.newCount > 0
  const text =
    kind === 'notFound' && hasShortWord(props.query.search ?? '')
      ? 'notFoundShortText'
      : (`${kind}Text` as const)

  return (
    <Stack
      role='status'
      spacing={1}
      sx={{ alignItems: 'center', textAlign: 'center', p: 8 }}
    >
      <Logo sx={{ fontSize: 96, opacity: 0.6 }} />
      <Typography variant='h6' component='p'>
        {t(hasNew ? 'newTitle' : `${kind}Title`)}
      </Typography>
      {hasNew ? (
        <Button onClick={props.onShowNew} variant='contained'>
          {t('showNew', { count: props.newCount })}
        </Button>
      ) : (
        <Typography color='secondary'>{t(text)}</Typography>
      )}
      {kind === 'noFeeds' && (
        <Button href={ROUTES.addFeed} variant='contained'>
          {tFeeds('addFeed')}
        </Button>
      )}
    </Stack>
  )
}

export default EmptyArticles
