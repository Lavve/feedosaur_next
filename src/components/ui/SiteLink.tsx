import OpenInNew from '@mui/icons-material/OpenInNew'
import { Link, Typography } from '@mui/material'
import type { SiteLinkProps } from '@/types/components'
import { getSiteLabel } from '@/utils/siteLabel'

const SiteLink = ({ url }: SiteLinkProps) => (
  <Link
    href={url}
    target='_blank'
    rel='noopener noreferrer'
    underline='hover'
    variant='body2'
    sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minHeight: 24 }}
  >
    <Typography component='span' variant='inherit' noWrap>
      {getSiteLabel(url)}
    </Typography>
    <OpenInNew sx={{ fontSize: 14 }} />
  </Link>
)

export default SiteLink
