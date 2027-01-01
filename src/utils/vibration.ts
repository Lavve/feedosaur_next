import { VIBRATION_MS } from '@/constants/vibration'

/** Browsers on computers have the function too, but nothing that vibrates. */
export const canVibrate = () =>
  'vibrate' in navigator && window.matchMedia('(pointer: coarse)').matches

export const vibrateOnce = () => {
  if (canVibrate()) {
    navigator.vibrate(VIBRATION_MS)
  }
}
