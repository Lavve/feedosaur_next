import MarkEmailRead from '@mui/icons-material/MarkEmailReadOutlined'
import MarkEmailUnread from '@mui/icons-material/MarkEmailUnreadOutlined'
import OpenInNew from '@mui/icons-material/OpenInNew'
import Star from '@mui/icons-material/Star'
import StarBorder from '@mui/icons-material/StarBorder'
import type { ArticleRowProps, SwipeSide } from '@/types/components'
import type { SwipeAction } from '@/types/userSettings'

export const useSwipeActions = ({
  article,
  swipe,
  onToggleRead,
  onToggleSaved,
}: Pick<
  ArticleRowProps,
  'article' | 'swipe' | 'onToggleRead' | 'onToggleSaved'
>) => {
  const { url, isRead, isSaved } = article

  const getSide = (action: SwipeAction): SwipeSide | null => {
    switch (action) {
      case 'read':
        return {
          icon: isRead ? <MarkEmailUnread /> : <MarkEmailRead />,
          onSwipe: () => onToggleRead(article),
        }
      case 'save':
        return {
          icon: isSaved ? <StarBorder /> : <Star />,
          onSwipe: () => onToggleSaved(article),
        }
      case 'open':
        return url
          ? {
              icon: <OpenInNew />,
              onSwipe: () => window.open(url, '_blank', 'noopener,noreferrer'),
            }
          : null
      case 'nothing':
        return null
    }
  }

  return { left: getSide(swipe.left), right: getSide(swipe.right) }
}
