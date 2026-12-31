'use client'

import { Box, ListItem, Stack, Switch, Typography } from '@mui/material'
import { useId } from 'react'
import InstalledPluginStatus from '@/components/plugins/InstalledPluginStatus'
import NumberSetting from '@/components/settings/NumberSetting'
import { usePluginSettings } from '@/hooks/plugins/usePluginSettings'
import type { PluginRowProps } from '@/types/components'

const PluginRow = ({ plugin }: PluginRowProps) => {
  const nameId = useId()
  const { isEnabled, settings, setEnabled, changeSetting } =
    usePluginSettings(plugin)

  return (
    <ListItem
      divider
      disableGutters
      sx={{
        display: 'block',
        py: 2,
        '&:first-of-type': { pt: 0 },
        '&:last-of-type': { pb: 0, borderBottom: 0 },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography id={nameId}>{plugin.name}</Typography>
          <Typography variant='body2' color='secondary'>
            {plugin.description}
          </Typography>
        </Box>
        <Switch
          edge='end'
          checked={isEnabled}
          onChange={(_event, isChecked) => setEnabled(isChecked)}
          slotProps={{ input: { 'aria-labelledby': nameId } }}
        />
      </Box>
      {plugin.installed && (
        <InstalledPluginStatus
          name={plugin.name}
          installed={plugin.installed}
        />
      )}
      {isEnabled && plugin.fields.length > 0 && (
        <Stack sx={{ gap: 2, mt: 2 }}>
          {plugin.fields.map(({ key, label, min, max }) => (
            <NumberSetting
              key={key}
              label={label}
              min={min}
              max={max}
              value={settings[key]}
              onSave={value => changeSetting(key, value)}
            />
          ))}
        </Stack>
      )}
    </ListItem>
  )
}

export default PluginRow
