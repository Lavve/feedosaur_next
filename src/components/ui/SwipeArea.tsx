import { Box } from '@mui/material'
import { useSwipe } from '@/hooks/useSwipe'
import type { SwipeAreaProps } from '@/types/components'

/** Everything here can also be done with a button, so the icons are enough. */
const SwipeArea = ({
  onSwipeLeft,
  onSwipeRight,
  leftIcon,
  rightIcon,
  children,
}: SwipeAreaProps) => {
  const { offset, isFarEnough, handlers } = useSwipe({
    onSwipeLeft,
    onSwipeRight,
  })
  const isRight = offset > 0
  return (
    <Box
      {...handlers}
      // Lets the browser scroll up and down, but not sideways
      sx={{ position: 'relative', overflow: 'hidden', touchAction: 'pan-y' }}
    >
      {offset !== 0 && (
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            insetBlock: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            color: isFarEnough ? 'primary.onContainer' : 'text.secondary',
            backgroundColor: isFarEnough ? 'primary.container' : 'action.hover',
          }}
          style={{
            width: Math.abs(offset),
            [isRight ? 'left' : 'right']: 0,
          }}
        >
          {isRight ? rightIcon : leftIcon}
        </Box>
      )}
      <Box
        style={{
          transform: offset === 0 ? undefined : `translateX(${offset}px)`,
          transition: offset === 0 ? 'transform 150ms' : undefined,
        }}
      >
        {children}
      </Box>
    </Box>
  )
}

export default SwipeArea
