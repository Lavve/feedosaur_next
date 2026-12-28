import { Button, Menu } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import MenuChoice from '@/components/ui/MenuChoice'
import { PLAYBACK_SPEEDS } from '@/constants/player'
import { useMenu } from '@/hooks/useMenu'
import { usePlayer } from '@/providers/PlayerProvider'

const SpeedMenu = () => {
  const t = useTranslations('player')
  const { speed, changeSpeed } = usePlayer()
  const { anchor, isOpen, open, close } = useMenu()
  const menuId = useId()

  return (
    <>
      <Button
        onClick={open}
        color='inherit'
        aria-label={t('speedIs', { speed })}
        aria-haspopup='menu'
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        sx={{ minWidth: 44, px: 0.5, color: 'action.active' }}
      >
        {t('speed', { speed })}
      </Button>
      <Menu
        id={menuId}
        anchorEl={anchor}
        open={isOpen}
        onClose={close}
        variant='menu'
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {PLAYBACK_SPEEDS.map(choice => (
          <MenuChoice
            key={choice}
            label={t('speed', { speed: choice })}
            isSelected={choice === speed}
            onClick={() => {
              close()
              if (choice !== speed) {
                changeSpeed(choice)
              }
            }}
          />
        ))}
      </Menu>
    </>
  )
}

export default SpeedMenu
