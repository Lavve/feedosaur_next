'use client'

import { Link } from '@mui/material'
import NextLink from 'next/link'
import { ROUTES } from '@/constants/routes'
import type { ChildrenProps } from '@/types/components'

const ApiDocsLink = ({ children }: ChildrenProps) => (
  <Link component={NextLink} href={ROUTES.apiDocs}>
    {children}
  </Link>
)

export default ApiDocsLink
