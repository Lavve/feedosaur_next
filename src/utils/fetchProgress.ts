type Progress = { done: number; total: number }

let progress: Progress = { done: 0, total: 0 }
const listeners = new Set<() => void>()

/** Outside React, since messages are shown above the providers of the app. */
export const fetchProgress = {
  get: () => progress,
  set: (next: Progress) => {
    progress = next
    for (const listener of listeners) {
      listener()
    }
  },
  subscribe: (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}
