export const isShortcutBlocked = (event: KeyboardEvent) =>
  event.defaultPrevented ||
  event.ctrlKey ||
  event.metaKey ||
  event.altKey ||
  (event.shiftKey && event.key.startsWith('Arrow')) ||
  (event.target instanceof Element &&
    event.target.closest(
      'input, textarea, select, video, audio, [contenteditable=true]'
    ) !== null) ||
  document.querySelector('[role=dialog]') !== null
