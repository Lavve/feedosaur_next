import Check from '@mui/icons-material/Check'
import DoneAll from '@mui/icons-material/DoneAll'
import MoreVert from '@mui/icons-material/MoreVert'
import Search from '@mui/icons-material/Search'
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import {
  Divider,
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
import { useArticleOrder } from '@/hooks/articles/useArticleOrder'
import { useMenu } from '@/hooks/useMenu'
import type { ArticleOrder } from '@/types/articles'
import type { ArticleListMenuProps } from '@/types/components'
import { getsNewArticles, toQueryString } from '@/utils/articleQuery'

const ORDERS: ArticleOrder[] = ['newest', 'oldest']

const ArticleListMenu = ({
  query,
  canReadAll,
  onReadAll,
}: ArticleListMenuProps) => {
  const t = useTranslations('articles')
  const menuId = useId()
  const { anchor, isOpen, open, close } = useMenu()
  const changeOrder = useArticleOrder()
  const isFeedList = getsNewArticles(query)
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
        <MenuItem component={Link} href={ROUTES.search} onClick={close}>
          <ListItemIcon>
            <Search />
          </ListItemIcon>
          <ListItemText>{t('search')}</ListItemText>
        </MenuItem>
        {isFeedList && (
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
        )}
        {isFeedList && (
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
        )}
        <Divider />
        {ORDERS.map(order => (
          <MenuItem
            key={order}
            role='menuitemradio'
            aria-checked={order === query.order}
            onClick={() => {
              close()
              if (order !== query.order) {
                changeOrder(order)
              }
            }}
          >
            <ListItemIcon>{order === query.order && <Check />}</ListItemIcon>
            <ListItemText>{t(`order.${order}`)}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}

export default ArticleListMenu
