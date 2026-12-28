let onArrival: (() => void) | null = null

/** Goes to another step in the history, and on from there without showing it. */
export const passStep = (delta: number, goOn: () => void) => {
  onArrival = goOn
  window.history.go(delta)
}

export const handlePassedStep = (event: PopStateEvent) => {
  if (onArrival) {
    event.stopImmediatePropagation()
    onArrival()
    onArrival = null
  }
}
