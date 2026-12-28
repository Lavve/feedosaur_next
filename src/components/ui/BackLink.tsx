'use client'

import Link from 'next/link'
import { useAppNavigation } from '@/hooks/useAppNavigation'
import type { AppLinkProps } from '@/types/components'

const BackLink = ({ href, ...props }: AppLinkProps) => {
  const { goBack } = useAppNavigation()

  return (
    <Link
      {...props}
      href={href}
      onNavigate={event => {
        event.preventDefault()
        goBack(href)
      }}
    />
  )
}

export default BackLink
