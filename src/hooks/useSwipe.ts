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
import { useVibrate } from '@/providers/VibrationProvider'
import type { SwipeAreaProps } from '@/types/components'

const isAtEdge = (x: number) =>
  x < SWIPE_EDGE_PX || x > window.innerWidth - SWIPE_EDGE_PX

export const useSwipe = ({ left, right }: Omit<SwipeAreaProps, 'children'>) => {
  const [offset, setOffset] = useState(0)
  const start = useRef<{ x: number; y: number } | null>(null)
  const isSwiping = useRef(false)
  const wasFarEnough = useRef(false)
  const vibrate = useVibrate()

  const handlePointerDown = (event: PointerEvent) => {
    isSwiping.current = false
    wasFarEnough.current = false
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
    const min = left ? -SWIPE_MAX_PX : 0
    const max = right ? SWIPE_MAX_PX : 0
    const next = Math.max(min, Math.min(max, x))
    const isFarEnough = Math.abs(next) >= SWIPE_DONE_PX
    if (isFarEnough && !wasFarEnough.current) {
      vibrate()
    }
    wasFarEnough.current = isFarEnough
    setOffset(next)
  }

  const reset = () => {
    start.current = null
    setOffset(0)
  }

  const handlePointerUp = () => {
    if (offset >= SWIPE_DONE_PX) {
      right?.onSwipe()
    } else if (offset <= -SWIPE_DONE_PX) {
      left?.onSwipe()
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
