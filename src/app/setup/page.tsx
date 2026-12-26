import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import AuthCard from '@/components/auth/AuthCard'
import SetupForm from '@/components/auth/SetupForm'
import { APP_NAME } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import { hasUsers } from '@/lib/db/users'

export const metadata: Metadata = { title: `Set up ${APP_NAME}` }

const SetupPage = async () => {
  // Without this the page would be built once, before there are any users
  await connection()
  if (hasUsers()) {
    redirect(ROUTES.login)
  }
  return (
    <AuthCard
      title='Create your account'
      description='The first account becomes the administrator.'
    >
      <SetupForm />
    </AuthCard>
  )
}

export default SetupPage
