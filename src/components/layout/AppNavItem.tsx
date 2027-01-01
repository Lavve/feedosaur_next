import {
  BottomNavigationAction,
  type Theme,
  useMediaQuery,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import NavIcon from '@/components/layout/NavIcon'
import NavMenu from '@/components/layout/NavMenu'
import MenuLink from '@/components/ui/MenuLink'
import { SELECTED_BACKGROUND } from '@/constants/theme'
import { useMenu } from '@/hooks/useMenu'
import type { AppNavItemProps } from '@/types/components'

const AppNavItem = ({
  href,
  label,
  icon,
  count,
  countText,
  isError,
  dotText,
  isCurrent,
  menu,
  ...props
}: AppNavItemProps) => {
  const t = useTranslations('nav')
  const menuId = useId()
  const { anchor, isOpen, open, close } = useMenu()
  // Wide screens have the same menu at the side
  const isPhone = useMediaQuery<Theme>(theme => theme.breakpoints.down('md'))
  const opensMenu = isPhone && menu !== undefined
  const getLabel = () => {
    if (dotText) {
      return t(dotText, { label })
    }
    return countText && count > 0 ? t(countText, { label, count }) : undefined
  }

  return (
    <>
      <BottomNavigationAction
        {...props}
        {...(opensMenu
          ? {
              onClick: open,
              'aria-haspopup': 'menu',
              'aria-expanded': isOpen,
              'aria-controls': isOpen ? menuId : undefined,
            }
          : { component: MenuLink, href })}
        label={label}
        icon={
          <NavIcon count={count} isError={isError} hasDot={Boolean(dotText)}>
            {icon}
          </NavIcon>
        }
        aria-label={getLabel()}
        aria-current={isCurrent ? 'page' : undefined}
        sx={{
          flex: { md: '0 0 64px' },
          minWidth: 0,
          py: { xs: 0.5 },
          '& .MuiBottomNavigationAction-label, & .MuiBottomNavigationAction-label.Mui-selected':
            { fontSize: { xs: '0.75rem' }, lineHeight: { xs: 1.4 } },
          borderStyle: 'solid',
          borderColor: 'transparent',
          borderWidth: { xs: '0 1px', md: '1px 0' },
          transition: theme =>
            theme.transitions.create(['background-color', 'color']),
          '@media (hover: hover)': {
            '&:hover:not(.Mui-selected)': { backgroundColor: 'action.hover' },
          },
          '&.Mui-selected': { backgroundColor: SELECTED_BACKGROUND },
        }}
      />
      {opensMenu && (
        <NavMenu
          id={menuId}
          menu={menu}
          anchor={anchor}
          isOpen={isOpen}
          isCurrentSection={isCurrent}
          onClose={close}
        />
      )}
    </>
  )
}

export default AppNavItem
