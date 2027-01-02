'use client'

import { IconButton, Tooltip } from '@mui/material'
import type { TitledIconButtonProps } from '@/types/components'

const TitledIconButton = ({
  title,
  placement,
  ...props
}: TitledIconButtonProps) => (
  // A disabled button never tells the tooltip that the mouse has left
  <Tooltip
    title={props.disabled || props.loading ? '' : title}
    placement={placement}
  >
    <IconButton aria-label={title} {...props} />
  </Tooltip>
)

export default TitledIconButton
