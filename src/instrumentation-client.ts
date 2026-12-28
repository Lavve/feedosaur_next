import { handlePassedStep } from '@/utils/passStep'

// Has to be added before the listener in Next.js, which shows every step
window.addEventListener('popstate', handlePassedStep)
