/** True while the user writes, or when the key belongs to something else. */
export const isShortcutBlocked = (event: KeyboardEvent) =>
  event.defaultPrevented ||
  event.ctrlKey ||
  event.metaKey ||
  event.altKey ||
  // Shift and an arrow selects text
  (event.shiftKey && event.key.startsWith('Arrow')) ||
  // The arrows move forward and back in a video
  (event.target instanceof Element &&
    event.target.closest(
      'input, textarea, select, video, audio, [contenteditable=true]'
    ) !== null) ||
  document.querySelector('[role=dialog]') !== null
