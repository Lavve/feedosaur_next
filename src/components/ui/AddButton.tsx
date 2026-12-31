'use client'

import { Add } from '@mui/icons-material'
import { Fab, Tooltip } from '@mui/material'
import { PAGE_MOTION_MS } from '@/constants/navigation'
import type { AddButtonProps } from '@/types/components'

const AddButton = ({ href, label }: AddButtonProps) => (
  <Tooltip title={label} placement='left'>
    <Fab
      data-add-button
      href={href}
      aria-label={label}
      sx={{
        position: 'fixed',
        right: { xs: 16, md: 24 },
        bottom: {
          xs: 'calc(var(--bottom-menu-height) + var(--player-height) + 16px)',
          md: 'calc(var(--player-height) + 24px)',
        },
        zIndex: 1,
        'body:has([data-form-actions]) &': { display: 'none' },
        // While the page moves, the button would be placed in it and not on the screen
        animation: `add-button ${PAGE_MOTION_MS}ms ${PAGE_MOTION_MS}ms backwards`,
        '@keyframes add-button': { from: { opacity: 0 } },
      }}
    >
      <Add />
    </Fab>
  </Tooltip>
)

export default AddButton
