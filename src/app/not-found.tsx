import AppShell from '@/components/layout/AppShell'
import NotFound from '@/components/layout/NotFound'
import { getCurrentUser } from '@/lib/auth/session'

const NotFoundPage = async () =>
  (await getCurrentUser()) ? (
    <AppShell>
      <NotFound />
    </AppShell>
  ) : (
    <NotFound />
  )

export default NotFoundPage
