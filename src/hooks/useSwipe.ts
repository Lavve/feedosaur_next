import {
  type MouseEvent,
  type PointerEvent,
  type SyntheticEvent,
  useRef,
  useState,
} from 'react'
import {
  SWIPE_DONE_PX,
  SWIPE_EDGE_PX,
  SWIPE_MAX_PX,
  SWIPE_START_PX,
} from '@/constants/swipe'

type Actions = { onSwipeLeft: () => void; onSwipeRight: () => void }

const isAtEdge = (x: number) =>
  x < SWIPE_EDGE_PX || x > window.innerWidth - SWIPE_EDGE_PX

/** Only for touch, since a mouse has the buttons and the keyboard. */
export const useSwipe = ({ onSwipeLeft, onSwipeRight }: Actions) => {
  const [offset, setOffset] = useState(0)
  const start = useRef<{ x: number; y: number } | null>(null)
  const isSwiping = useRef(false)

  const handlePointerDown = (event: PointerEvent) => {
    isSwiping.current = false
    start.current =
      event.pointerType === 'touch' &&
      event.isPrimary &&
      !isAtEdge(event.clientX)
        ? { x: event.clientX, y: event.clientY }
        : null
  }

  const handlePointerMove = (event: PointerEvent) => {
    if (!start.current || !event.isPrimary) {
      return
    }
    const x = event.clientX - start.current.x
    const y = event.clientY - start.current.y
    if (!isSwiping.current) {
      if (Math.abs(y) > SWIPE_START_PX) {
        start.current = null
        return
      }
      if (Math.abs(x) < SWIPE_START_PX) {
        return
      }
      isSwiping.current = true
    }
    setOffset(Math.max(-SWIPE_MAX_PX, Math.min(SWIPE_MAX_PX, x)))
  }

  const reset = () => {
    start.current = null
    setOffset(0)
  }

  const handlePointerUp = () => {
    if (offset >= SWIPE_DONE_PX) {
      onSwipeRight()
    } else if (offset <= -SWIPE_DONE_PX) {
      onSwipeLeft()
    }
    reset()
  }

  /** The browser sends a click after a swipe, which would open the article. */
  const handleClickCapture = (event: MouseEvent | SyntheticEvent) => {
    if (isSwiping.current) {
      isSwiping.current = false
      event.preventDefault()
      event.stopPropagation()
    }
  }

  return {
    offset,
    isFarEnough: Math.abs(offset) >= SWIPE_DONE_PX,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: reset,
      onClickCapture: handleClickCapture,
    },
  }
}
