import { ROUTES } from '@/constants/routes'
import { FORMATS } from '@/lib/notifications/formats'
import type { Describe, MemberDetails } from '@/types/notifications'

export const describeMember: Describe<MemberDetails> = (
  { name },
  { kind }
) => ({
  itemCount: 1,
  getValues: () => ({ member: FORMATS[kind].clean(name) }),
  link: ROUTES.users,
  data: { member: name },
})
