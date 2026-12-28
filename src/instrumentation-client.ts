import { startReturn } from '@/utils/keptSteps'
import { handlePassedStep } from '@/utils/passStep'

// Both have to be added before the listener in Next.js, which shows the page
window.addEventListener('popstate', handlePassedStep)
window.addEventListener('popstate', event => {
  if (event.state) {
    startReturn()
  }
})
