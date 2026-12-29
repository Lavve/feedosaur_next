import { Box, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import CodeText from '@/components/apiDocs/CodeText'
import type { ApiFieldsProps } from '@/types/components'

const ApiFields = ({ title, text, fields }: ApiFieldsProps) => {
  const t = useTranslations('apiKeys.docs')

  return (
    <div>
      <Typography component='h4' variant='subtitle2'>
        {title}
      </Typography>
      {text && (
        <Typography variant='body2' color='secondary' lang='en'>
          <CodeText text={text} />
        </Typography>
      )}
      {fields.length > 0 && (
        <Box component='ul' sx={{ listStyle: 'none', m: 0, p: 0 }}>
          {fields.map(field => (
            <Box
              key={field.name}
              component='li'
              sx={{ py: 1, borderBottom: 1, borderColor: 'divider' }}
            >
              <Typography variant='body2' sx={{ overflowWrap: 'anywhere' }}>
                <Box component='code' sx={{ fontWeight: 600, mr: 1 }}>
                  {field.name}
                </Box>
                <Typography component='span' variant='caption' lang='en'>
                  {field.type}
                </Typography>
                {field.isRequired && (
                  <Typography
                    component='span'
                    variant='caption'
                    color='primary'
                    sx={{ ml: 1 }}
                  >
                    {t('required')}
                  </Typography>
                )}
              </Typography>
              {field.text && (
                <Typography variant='body2' color='secondary' lang='en'>
                  <CodeText text={field.text} />
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      )}
    </div>
  )
}

export default ApiFields
