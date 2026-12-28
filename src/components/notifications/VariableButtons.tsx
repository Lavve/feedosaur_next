import { Box, ButtonBase, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import { TEMPLATE_VARIABLES } from '@/constants/notifications'
import type { VariableButtonsProps } from '@/types/components'

const VariableButtons = ({ event, onInsert }: VariableButtonsProps) => {
  const t = useTranslations('notifications')
  const titleId = useId()

  return (
    <Box role='group' aria-labelledby={titleId}>
      <Typography id={titleId} variant='body2' color='secondary'>
        {t('variables')}
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
          gap: 1,
          mt: 1,
        }}
      >
        {TEMPLATE_VARIABLES[event].map(variable => (
          <ButtonBase
            key={variable}
            // Keeps the cursor in the field, and the keyboard open on a phone
            onMouseDown={mouseEvent => mouseEvent.preventDefault()}
            onClick={() => onInsert(variable)}
            sx={{
              display: 'block',
              px: 1.5,
              py: 1,
              textAlign: 'left',
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
              '&:hover, &.Mui-focusVisible': {
                backgroundColor: 'action.hover',
              },
            }}
          >
            <Typography
              variant='body2'
              color='primary'
              sx={{ fontWeight: 600 }}
            >
              {`%${variable}%`}
            </Typography>
            <Typography
              variant='caption'
              color='secondary'
              sx={{ display: 'block', lineHeight: 1.3 }}
            >
              {t(`variableNames.${variable}`)}
            </Typography>
          </ButtonBase>
        ))}
      </Box>
    </Box>
  )
}

export default VariableButtons
