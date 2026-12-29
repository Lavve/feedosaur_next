import {
  ArrowDownward,
  ArrowUpward,
  DoneAll,
  MoreVert,
  Search,
  ViewAgendaOutlined,
  ViewDayOutlined,
  ViewHeadline,
  ViewListOutlined,
  VisibilityOffOutlined,
  VisibilityOutlined,
} from '@mui/icons-material'
import {
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import MenuChoice from '@/components/ui/MenuChoice'
import MenuLink from '@/components/ui/MenuLink'
import { ROUTES } from '@/constants/routes'
import { LIST_DENSITIES } from '@/constants/userSettings'
import { useArticleOrder } from '@/hooks/articles/useArticleOrder'
import { useMenu } from '@/hooks/useMenu'
import { useSearch } from '@/providers/SearchProvider'
import type { ArticleOrder } from '@/types/articles'
import type { ArticleListMenuProps } from '@/types/components'
import { getsNewArticles, toQueryString } from '@/utils/articleQuery'

const ORDERS: ArticleOrder[] = ['newest', 'oldest']

const ORDER_ICONS = { newest: <ArrowDownward />, oldest: <ArrowUpward /> }

const DENSITY_ICONS = {
  compact: <ViewHeadline />,
  cozy: <ViewListOutlined />,
  detailed: <ViewAgendaOutlined />,
  expanded: <ViewDayOutlined />,
}

const ArticleListMenu = ({
  query,
  density,
  onChangeDensity,
  canReadAll,
  onReadAll,
}: ArticleListMenuProps) => {
  const t = useTranslations('articles')
  const menuId = useId()
  const { anchor, isOpen, open, close } = useMenu()
  const changeOrder = useArticleOrder()
  const { openSearch } = useSearch()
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
      <Menu
        id={menuId}
        anchorEl={anchor}
        open={isOpen}
        onClose={close}
        variant='menu'
      >
        <MenuItem
          onClick={() => {
            close()
            openSearch()
          }}
        >
          <ListItemIcon>
            <Search />
          </ListItemIcon>
          <ListItemText>{t('search')}</ListItemText>
        </MenuItem>
        {isFeedList && (
          <MenuItem
            component={MenuLink}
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
          <MenuChoice
            key={order}
            icon={ORDER_ICONS[order]}
            label={t(`order.${order}`)}
            isSelected={order === query.order}
            onClick={() => {
              close()
              if (order !== query.order) {
                changeOrder(order)
              }
            }}
          />
        ))}
        <Divider />
        {LIST_DENSITIES.map(choice => (
          <MenuChoice
            key={choice}
            icon={DENSITY_ICONS[choice]}
            label={t(`density.${choice}`)}
            isSelected={choice === density}
            onClick={() => {
              close()
              if (choice !== density) {
                onChangeDensity(choice)
              }
            }}
          />
        ))}
      </Menu>
    </>
  )
}

export default ArticleListMenu
