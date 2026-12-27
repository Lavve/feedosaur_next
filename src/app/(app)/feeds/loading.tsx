import { Skeleton, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'

const ROWS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']

const FeedsLoading = () => {
  const t = useTranslations('feeds')

  return (
    <PageContent>
      <PageHeader title={t('title')} />
      <Stack spacing={1}>
        {ROWS.map(row => (
          <Skeleton key={row} variant='rounded' height={44} />
        ))}
      </Stack>
    </PageContent>
  )
}

export default FeedsLoading
