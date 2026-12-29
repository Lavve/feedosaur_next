import { Button, ListItem, ListItemText } from '@mui/material'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import RelativeTime from '@/components/ui/RelativeTime'
import type { ApiKeyRowProps } from '@/types/components'

const ApiKeyRow = ({ apiKey, isPending, onRemove }: ApiKeyRowProps) => {
  const t = useTranslations('apiKeys')
  const { name, access, start, lastUsedAt } = apiKey

  return (
    <ListItem disableGutters divider sx={{ gap: 1 }}>
      <ListItemText
        primary={name}
        secondary={
          <>
            {t('details', { access: t(`accessChoices.${access}`), start })}
            <br />
            {lastUsedAt === null
              ? t('neverUsed')
              : t.rich('lastUsed', {
                  time: () => <RelativeTime time={lastUsedAt} isLong />,
                })}
          </>
        }
        slotProps={{ primary: { noWrap: true } }}
      />
      <Button
        color='error'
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
