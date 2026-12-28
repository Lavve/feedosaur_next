import { ROUTES } from '@/constants/routes'
import { FORMATS } from '@/lib/notifications/formats'
import { getSentTexts } from '@/lib/notifications/texts'
import type { Describe, SignInDetails } from '@/types/notifications'

export const describeSignIn: Describe<SignInDetails> = (
  { device },
  { kind, locale }
) => ({
  itemCount: 1,
  getValues: () => ({
    device: FORMATS[kind].clean(device ?? getSentTexts(locale).unknownDevice),
  }),
  link: ROUTES.profile,
  data: { device },
})
