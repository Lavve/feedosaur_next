import { prefersReducedMotion } from '@/utils/prefersReducedMotion'

/** False when the page is already at the top. */
export const scrollToTop = () => {
  const page = document.querySelector('main')
  if (!page || page.scrollTop <= 0) {
    return false
  }
  page.scrollTo({
    top: 0,
    behavior: prefersReducedMotion() ? 'instant' : 'smooth',
  })
  return true
}
