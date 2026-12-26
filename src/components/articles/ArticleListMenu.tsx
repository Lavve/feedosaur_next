import DoneAll from '@mui/icons-material/DoneAll'
import MoreVert from '@mui/icons-material/MoreVert'
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import {
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
} from '@mui/material'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import { ROUTES } from '@/constants/routes'
import { useMenu } from '@/hooks/useMenu'
import type { ArticleListMenuProps } from '@/types/components'
import { toQueryString } from '@/utils/articleQuery'

const ArticleListMenu = ({
  query,
  canReadAll,
  onReadAll,
}: ArticleListMenuProps) => {
  const t = useTranslations('articles')
  const menuId = useId()
  const { anchor, isOpen, open, close } = useMenu()
  const isAll = query.view === 'all'
  return (
    <>
      <Tooltip title={t('more')}>
        <IconButton
          onClick={open}
          aria-label={t('more')}
          aria-haspopup='menu'
          aria-expanded={isOpen}
          aria-controls={isOpen ? menuId : undefined}
          edge='end'
        >
          <MoreVert />
        </IconButton>
      </Tooltip>
      <Menu id={menuId} anchorEl={anchor} open={isOpen} onClose={close}>
        <MenuItem
          component={Link}
          href={
            ROUTES.home +
            toQueryString({ ...query, view: isAll ? 'unread' : 'all' })
          }
          onClick={close}
        >
          <ListItemIcon>
            {isAll ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
          </ListItemIcon>
          <ListItemText>{t(isAll ? 'hideRead' : 'showRead')}</ListItemText>
        </MenuItem>
        <MenuItem
          disabled={!canReadAll}
          onClick={() => {
            close()
            onReadAll()
          }}
        >
          <ListItemIcon>
            <DoneAll />
          </ListItemIcon>
          <ListItemText>{t('readAll')}</ListItemText>
        </MenuItem>
      </Menu>
    </>
  )
}

export default ArticleListMenu
