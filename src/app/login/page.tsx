import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import AuthCard from '@/components/auth/AuthCard'
import LoginForm from '@/components/auth/LoginForm'
import { APP_NAME, APP_TAGLINE } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import { getCurrentUser } from '@/lib/auth/session'
import { hasUsers } from '@/lib/db/users'

export const metadata: Metadata = { title: `Sign in to ${APP_NAME}` }

const LoginPage = async () => {
  if (await getCurrentUser()) {
    redirect(ROUTES.home)
  }
  if (!hasUsers()) {
    redirect(ROUTES.setup)
  }
  return (
    <AuthCard title={APP_NAME} description={APP_TAGLINE}>
      <LoginForm />
    </AuthCard>
  )
}

export default LoginPage
