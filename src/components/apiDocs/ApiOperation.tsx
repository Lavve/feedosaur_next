'use client'

import { ExpandMore } from '@mui/icons-material'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Stack,
  Typography,
} from '@mui/material'
import ApiExample from '@/components/apiDocs/ApiExample'
import ApiFields from '@/components/apiDocs/ApiFields'
import CodeText from '@/components/apiDocs/CodeText'
import type { ApiOperationProps } from '@/types/components'

const ApiOperation = ({ operation }: ApiOperationProps) => {
  const { method, path, summary, description, needsWrite } = operation
  const { parameters, body, answer, errors } = operation

  return (
    <Accordion
      disableGutters
      variant='outlined'
      slotProps={{
        heading: { component: 'h3' },
        // The example needs the address of the server, which the browser knows
        transition: { unmountOnExit: true },
      }}
    >
      <AccordionSummary expandIcon={<ExpandMore />}>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component='code'
            variant='body2'
            sx={{ fontFamily: 'monospace', overflowWrap: 'anywhere' }}
          >
            <Box component='span' sx={{ color: 'primary.main', mr: 1 }}>
              {method}
            </Box>
            {path}
          </Typography>
          <Typography variant='body2' color='secondary' lang='en'>
            {summary}
          </Typography>
        </Box>
      </AccordionSummary>
      <AccordionDetails>
        <Stack spacing={2}>
          {description && (
            <Typography variant='body2' lang='en'>
              <CodeText text={description} />
            </Typography>
          )}
          {needsWrite && (
            <Typography variant='body2' lang='en'>
              The key must be allowed to change things.
            </Typography>
          )}
          <ApiExample operation={operation} />
          {parameters.length > 0 && (
            <ApiFields title='Parameters' fields={parameters} />
          )}
          {body.length > 0 && <ApiFields title='Send' fields={body} />}
          <ApiFields title='Answer' text={answer.text} fields={answer.fields} />
          {errors.length > 0 && (
            <div>
              <Typography component='h4' variant='subtitle2' lang='en'>
                Errors
              </Typography>
              {errors.map(error => (
                <Typography
                  key={error}
                  variant='body2'
                  color='secondary'
                  lang='en'
                >
                  <CodeText text={error} />
                </Typography>
              ))}
            </div>
          )}
        </Stack>
      </AccordionDetails>
    </Accordion>
  )
}

export default ApiOperation
