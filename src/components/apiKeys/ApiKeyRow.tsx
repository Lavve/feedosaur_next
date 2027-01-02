import { DeleteOutlined, KeyOutlined } from '@mui/icons-material'
import { Box, Chip, ListItem, ListItemIcon, ListItemText } from '@mui/material'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import RelativeTime from '@/components/ui/RelativeTime'
import TitledIconButton from '@/components/ui/TitledIconButton'
import { useLocalDate } from '@/hooks/useLocalDate'
import type { ApiKeyRowProps } from '@/types/components'

const ApiKeyRow = ({ apiKey, isPending, onRemove }: ApiKeyRowProps) => {
  const t = useTranslations('apiKeys')
  const { name, access, start, createdAt, lastUsedAt } = apiKey
  const date = useLocalDate(createdAt)

  return (
    <ListItem disableGutters sx={{ gap: 1 }}>
      <ListItemIcon sx={{ minWidth: 32 }}>
        <KeyOutlined />
      </ListItemIcon>
      <ListItemText
        primary={
          <>
            {name}
            <Chip
              label={t(`accessChoices.${access}`)}
              color={access === 'write' ? 'primary' : 'default'}
              size='small'
            />
          </>
        }
        secondary={
          <>
            {lastUsedAt === null
              ? t('neverUsed', { date })
              : t.rich('lastUsed', {
                  time: () => <RelativeTime time={lastUsedAt} isLong />,
                })}
            <Box
              component='span'
              sx={{ display: 'block', fontFamily: 'monospace' }}
            >
              {start}…
            </Box>
          </>
        }
        slotProps={{
          primary: {
            sx: {
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              columnGap: 1,
              overflowWrap: 'anywhere',
            },
          },
        }}
      />
      <TitledIconButton
        color='tinted'
        onClick={() => onRemove(apiKey)}
        disabled={isPending}
        title={t('removeNamed', { name })}
        sx={{
          width: 44,
          height: 44,
          color: 'error.main',
        }}
      >
        <DeleteOutlined />
      </TitledIconButton>
    </ListItem>
  )
}

export default memo(ApiKeyRow)
