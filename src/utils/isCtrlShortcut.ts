/** Ctrl and the key, or Command and the key on a Mac. */
export const isCtrlShortcut = (event: KeyboardEvent, key: string) =>
  (event.ctrlKey || event.metaKey) &&
  !event.altKey &&
  !event.shiftKey &&
  event.key.toLowerCase() === key
