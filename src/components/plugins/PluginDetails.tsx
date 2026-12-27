import { Link, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { PluginDetailsProps } from '@/types/components'
import { getRepositoryUrl } from '@/utils/pluginRepository'

const PluginDetails = ({ repository, version }: PluginDetailsProps) => {
  const t = useTranslations('plugins')

  return (
    <Typography variant='body2' color='secondary'>
      {t.rich('source', {
        version,
        repository,
        link: text => (
          <Link
            href={getRepositoryUrl(repository)}
            target='_blank'
            rel='noopener noreferrer'
            underline='hover'
          >
            {text}
          </Link>
        ),
      })}
    </Typography>
  )
}

export default PluginDetails
