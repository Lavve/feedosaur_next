import { Button, ListItem, ListItemText } from '@mui/material'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import RelativeTime from '@/components/ui/RelativeTime'
import { useLocalDate } from '@/hooks/useLocalDate'
import type { ApiKeyRowProps } from '@/types/components'

const ApiKeyRow = ({ apiKey, isPending, onRemove }: ApiKeyRowProps) => {
  const t = useTranslations('apiKeys')
  const { name, access, start, createdAt, lastUsedAt } = apiKey
  const date = useLocalDate(createdAt)

  return (
    <ListItem disableGutters divider sx={{ gap: 1 }}>
      <ListItemText
        primary={name}
        secondary={
          <>
            {t('details', { access: t(`accessChoices.${access}`), start })}
            <br />
            {lastUsedAt === null
              ? t('neverUsed', { date })
              : t.rich('lastUsed', {
                  time: () => <RelativeTime time={lastUsedAt} isLong />,
                })}
          </>
        }
        slotProps={{ primary: { sx: { overflowWrap: 'anywhere' } } }}
      />
      <Button
        color='error'
        variant='outlined'
        onClick={() => onRemove(apiKey)}
        disabled={isPending}
        aria-label={t('removeNamed', { name })}
        sx={{ flexShrink: 0 }}
      >
        {t('remove')}
      </Button>
    </ListItem>
  )
}

export default memo(ApiKeyRow)
