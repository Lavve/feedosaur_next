import { SvgIcon, type SvgIconProps } from '@mui/material'

/** The mascot: the RSS symbol with a dinosaur as its outer arc. */
const Logo = (props: SvgIconProps) => (
  <SvgIcon viewBox='0 0 64 64' color='primary' {...props}>
    <circle cx='10.8' cy='51.2' r='6.8' />
    <path d='M23.8 16.2L33.5 8.9L31.6 20.9ZM35.2 23.8L46.5 19.7L41.2 30.6ZM43.8 34.5L55.9 33.8L47.6 42.6ZM49 47.1L60.7 50L50.2 56.1Z' />
    <path
      fillRule='evenodd'
      d='M1.5 14.5C1.5 9 5 6 10 6H16.5C22.5 6 26 9.5 26 14.5S22.5 22.5 17 22.5H8C4 22.5 1.5 19 1.5 14.5ZM9.9 12.8a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z'
    />
    <path
      d='M4 33A25 25 0 0 1 29 58M15.3 16A43.5 43.5 0 0 1 47.5 58'
      fill='none'
      stroke='currentColor'
      strokeWidth='8.5'
    />
  </SvgIcon>
)

export default Logo
