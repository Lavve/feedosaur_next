import {
  MarkEmailReadOutlined,
  MarkEmailUnreadOutlined,
  OpenInNew,
  Star,
  StarBorder,
} from '@mui/icons-material'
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
          icon: isRead ? (
            <MarkEmailUnreadOutlined />
          ) : (
            <MarkEmailReadOutlined />
          ),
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
