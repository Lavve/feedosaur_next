import { SvgIcon, type SvgIconProps } from '@mui/material'

/** The mascot: the RSS symbol with a dinosaur as its outer arc. */
const Logo = (props: SvgIconProps) => (
  <SvgIcon viewBox='0 -2 64 64' color='primary' {...props}>
    <circle cx='11' cy='51' r='7' />
    <path d='M46 58H48.5L61 50.2L48 45H46ZM47.7 44.1L57.3 32L43.9 33.5ZM42.7 31.3L47.2 16.5L35.3 22.7Z' />
    <path
      fillRule='evenodd'
      d='M4 12.7C4 5.4 8.1 1.5 14.3 1.5H22C29.4 1.5 33.5 6 33.5 12.7S29.4 23 22.6 23H12C7 23 4 18.5 4 12.7ZM13 10.8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z'
    />
    <path
      d='M4 33H11A18 18 0 0 1 29 51V58'
      fill='none'
      stroke='currentColor'
      strokeWidth='8'
    />
    <path
      d='M19.6 18.9A33.25 33.25 0 0 1 44.25 51V58'
      fill='none'
      stroke='currentColor'
      strokeWidth='8.5'
    />
  </SvgIcon>
)

export default Logo
