import { Box, ListItemButton, Typography } from '@mui/material'
import FeedIcon from '@/components/feeds/FeedIcon'
import RelativeTime from '@/components/ui/RelativeTime'
import { useShowWhenActive } from '@/hooks/articles/useShowWhenActive'
import type { SearchHitProps } from '@/types/components'

const SearchHit = ({
  id,
  article,
  isActive,
  onFocus,
  onBlur,
  onKeyDown,
  onClick,
}: SearchHitProps) => {
  const ref = useShowWhenActive(isActive)
  const { title, language, feedTitle, feedIcon, sortAt, isRead } = article

  return (
    <ListItemButton
      ref={ref}
      id={id}
      role='option'
      aria-selected={isActive}
      selected={isActive}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
      onClick={onClick}
      sx={{ gap: 1.5, px: 2, py: 0.75 }}
    >
      <FeedIcon src={feedIcon} title={feedTitle} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          lang={language}
          noWrap
          color={isRead ? 'secondary' : 'textPrimary'}
          sx={{ fontWeight: isRead ? 400 : 600, lineHeight: 1.4 }}
        >
          {title}
        </Typography>
        <Typography variant='caption' component='p' color='secondary' noWrap>
          {feedTitle} · <RelativeTime time={sortAt} />
        </Typography>
      </Box>
    </ListItemButton>
  )
}

export default SearchHit
