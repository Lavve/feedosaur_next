import { APP_NAME } from '@/constants/app'
import {
  MAX_LISTED_ITEMS,
  MESSAGE_MAX_BYTES,
  MESSAGE_TITLE_MAX_LENGTH,
} from '@/constants/notifications'
import { APP_VERSION } from '@/constants/version'
import { describeArticles } from '@/lib/notifications/describeArticles'
import { describeCleanup } from '@/lib/notifications/describeCleanup'
import { describeFeeds } from '@/lib/notifications/describeFeeds'
import { describeFilter } from '@/lib/notifications/describeFilter'
import { describeMember } from '@/lib/notifications/describeMember'
import { describePlugins } from '@/lib/notifications/describePlugins'
import { describeProblem } from '@/lib/notifications/describeProblem'
import { describeSignIn } from '@/lib/notifications/describeSignIn'
import { describeUpdate } from '@/lib/notifications/describeUpdate'
import type {
  Description,
  EventDetails,
  MessageContext,
  NotificationMessage,
  Receiver,
  Template,
  TemplateValues,
} from '@/types/notifications'
import { formatClock, formatDate } from '@/utils/dateFormat'
import { addEventIds } from '@/utils/eventLink'
import { fillTemplate } from '@/utils/template'
import { truncate } from '@/utils/text'

const describe = (details: EventDetails, receiver: Receiver): Description => {
  switch (details.event) {
    case 'article':
      return describeArticles(details, receiver)
    case 'filter':
      return describeFilter(details, receiver)
    case 'feed':
      return describeFeeds(details, receiver)
    case 'update':
      return describeUpdate(details, receiver)
    case 'signin':
      return describeSignIn(details, receiver)
    case 'plugin':
      return describePlugins(details, receiver)
    case 'member':
      return describeMember(details, receiver)
    case 'cleanup':
      return describeCleanup(details, receiver)
    case 'problem':
      return describeProblem(details, receiver)
  }
}

const getSharedValues = (
  { unread, appUrl, time }: MessageContext,
  { locale, dateStyle, timeZone }: Receiver
) => ({
  unread: String(unread),
  date: formatDate(locale, dateStyle, time, timeZone ?? undefined),
  time: formatClock(dateStyle, time, timeZone ?? undefined),
  appname: APP_NAME,
  appversion: APP_VERSION,
  appurl: appUrl,
})

export const createValues = (
  details: EventDetails,
  context: MessageContext,
  receiver: Receiver
): TemplateValues => ({
  ...getSharedValues(context, receiver),
  ...describe(details, receiver).getValues(MAX_LISTED_ITEMS),
})

export const createMessage = (
  details: EventDetails,
  context: MessageContext,
  receiver: Receiver,
  template: Template
): NotificationMessage => {
  const { itemCount, getValues, link, data } = describe(details, receiver)
  const shared = getSharedValues(context, receiver)
  const maxBytes = MESSAGE_MAX_BYTES[receiver.kind]
  const fill = (text: string, shownCount: number) =>
    fillTemplate(text, { ...shared, ...getValues(shownCount) })

  let shownCount = Math.min(itemCount, MAX_LISTED_ITEMS)
  let body = fill(template.body, shownCount)
  // Cutting the text could break a link in half, so the list gets shorter first
  while (Buffer.byteLength(body) > maxBytes && shownCount > 1) {
    shownCount--
    body = fill(template.body, shownCount)
  }
  const title = fill(template.title, shownCount).replace(/\s+/g, ' ').trim()
  const { unread, appUrl, time, eventIds = [] } = context
  return {
    title: truncate(title, MESSAGE_TITLE_MAX_LENGTH),
    body: truncate(body.trim(), maxBytes),
    link: link?.startsWith('/')
      ? addEventIds(appUrl + link, eventIds)
      : (link ?? appUrl),
    data: {
      event: details.event,
      ...data,
      unread,
      time: new Date(time).toISOString(),
      app: { name: APP_NAME, version: APP_VERSION, url: appUrl },
    },
  }
}
