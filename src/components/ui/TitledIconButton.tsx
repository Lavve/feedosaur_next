'use client'

import { IconButton, Tooltip } from '@mui/material'
import type { TitledIconButtonProps } from '@/types/components'

const MARKED = {
  bgcolor:
    'color-mix(in srgb, var(--mui-palette-primary-main) 20%, transparent)',
}

const TitledIconButton = ({
  title,
  isMarked = false,
  placement,
  sx = {},
  ...props
}: TitledIconButtonProps) => (
  // A disabled button never tells the tooltip that the mouse has left
  <Tooltip
    title={props.disabled || props.loading ? '' : title}
    placement={placement}
  >
    <IconButton
      aria-label={title}
      {...props}
      sx={[
        isMarked && {
          ...MARKED,
          // A touch counts as hover afterwards, which takes the color away
          '&:hover': { '@media (hover: none)': MARKED },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  </Tooltip>
)

export default TitledIconButton
