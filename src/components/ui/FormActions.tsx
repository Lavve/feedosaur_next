import { Alert, Box } from '@mui/material'
import type { FormActionsProps } from '@/types/components'

const FormActions = ({ error, start, children }: FormActionsProps) => (
  <Box
    data-form-actions
    sx={{
      position: 'sticky',
      bottom: 0,
      zIndex: 1,
      // Stronger than the margins of the Stack that the form is
      '&&': { mx: -2 },
      px: 2,
      py: 1,
      borderTop: 1,
      borderColor: 'divider',
      backgroundColor: 'background.default',
    }}
  >
    {error && (
      <Alert severity='error' sx={{ mb: 1 }}>
        {error}
      </Alert>
    )}
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
      {start}
      <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>{children}</Box>
    </Box>
  </Box>
)

export default FormActions
