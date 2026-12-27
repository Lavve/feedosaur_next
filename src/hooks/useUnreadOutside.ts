import { useEffect } from 'react'
import { UNREAD_ICON } from '@/constants/app'
import { addUnreadToTitle } from '@/utils/unreadTitle'

const showTitle = (count: number) => {
  const title = addUnreadToTitle(document.title, count)
  if (title !== document.title) {
    document.title = title
  }
}

const showIcon = (hasUnread: boolean) => {
  const unreadIcon = new URL(UNREAD_ICON, window.location.origin).href
  // Next.js can add its own again, and the browser chooses any of them
  const icons = document.querySelectorAll<HTMLLinkElement>(
    'link[rel=icon][type="image/svg+xml"]'
  )
  for (const icon of icons) {
    icon.dataset.plain ??= icon.href
    const address = hasUnread ? unreadIcon : icon.dataset.plain
    if (icon.href !== address) {
      icon.href = address
    }
  }
}

const showBadge = async (count: number) => {
  try {
    await (count > 0
      ? navigator.setAppBadge?.(count)
      : navigator.clearAppBadge?.())
  } catch {
    // Not allowed here, and nothing that the user can do about it
  }
}

export const useUnreadOutside = (count: number) => {
  useEffect(() => {
    const show = (shownCount: number) => {
      showTitle(shownCount)
      showIcon(shownCount > 0)
    }
    show(count)
    showBadge(count)
    // Next.js writes a new title on every page
    const observer = new MutationObserver(() => show(count))
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    })
    return () => {
      observer.disconnect()
      show(0)
      showBadge(0)
    }
  }, [count])
}
