import { RELEASES_URL } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import { FORMATS } from '@/lib/notifications/formats'
import { listItems } from '@/lib/notifications/listItems'
import type { Describe, UpdateDetails } from '@/types/notifications'

export const describeUpdate: Describe<UpdateDetails> = (
  { version, changes },
  { kind, locale }
) => {
  const { clean } = FORMATS[kind]
  return {
    itemCount: changes.length,
    getValues: shownCount => ({
      newversion: clean(version),
      changes: listItems(
        changes,
        shownCount,
        locale,
        change => `• ${clean(change)}`
      ),
      releaseurl: RELEASES_URL,
    }),
    link: ROUTES.updates,
    data: { version, changes, url: RELEASES_URL },
  }
}
