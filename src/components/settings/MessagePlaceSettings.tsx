import { ChatBubbleOutlineOutlined } from '@mui/icons-material'
import { Box, ToggleButton, ToggleButtonGroup } from '@mui/material'
import { useTranslations } from 'next-intl'
import SettingGroup from '@/components/settings/SettingGroup'
import SettingRow from '@/components/settings/SettingRow'
import ThisDeviceChip from '@/components/settings/ThisDeviceChip'
import { MESSAGE_HORIZONTAL, MESSAGE_VERTICAL } from '@/constants/messagePlace'
import type { MessagePlaceSettingsProps } from '@/types/components'

const MessagePlaceSettings = ({
  place,
  onChange,
}: MessagePlaceSettingsProps) => {
  const t = useTranslations('settings')

  return (
    <SettingGroup
      icon={<ChatBubbleOutlineOutlined />}
      title={t('messagePlace')}
      text={t('messagePlaceHelp')}
      action={<ThisDeviceChip />}
    >
      <SettingRow label={t('messageVertical')} labelId='message-vertical'>
        <ToggleButtonGroup
          exclusive
          color='primary'
          aria-labelledby='message-vertical'
          value={place.vertical}
          onChange={(_event, vertical) => vertical && onChange({ vertical })}
        >
          {MESSAGE_VERTICAL.map(vertical => (
            <ToggleButton key={vertical} value={vertical}>
              {t(`messagePlaces.${vertical}`)}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </SettingRow>
      {/* On small screens the messages are as wide as the screen */}
      <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
        <SettingRow label={t('messageHorizontal')} labelId='message-horizontal'>
          <ToggleButtonGroup
            exclusive
            color='primary'
            aria-labelledby='message-horizontal'
            value={place.horizontal}
            onChange={(_event, horizontal) =>
              horizontal && onChange({ horizontal })
            }
          >
            {MESSAGE_HORIZONTAL.map(horizontal => (
              <ToggleButton key={horizontal} value={horizontal}>
                {t(`messagePlaces.${horizontal}`)}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </SettingRow>
      </Box>
    </SettingGroup>
  )
}

export default MessagePlaceSettings
