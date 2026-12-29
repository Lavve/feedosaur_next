import { LIGHT_COLORS, PRIMARY_COLORS } from '@/constants/theme'
import { callApi } from './callApi'
import { getConnection } from './connection'
import { getText, loadLanguage } from './getText'

const MAX_COUNT = 999

let latestRun = 0

const showOnIcon = (text: string, title: string) =>
  Promise.all([
    chrome.action.setBadgeText({ text }),
    chrome.action.setTitle({ title }),
  ])

const setBadgeColors = (background: string, text: string) =>
  Promise.all([
    chrome.action.setBadgeBackgroundColor({ color: background }),
    chrome.action.setBadgeTextColor({ color: text }),
  ])

const showCount = async (unread: number) => {
  const { container, onContainer } = PRIMARY_COLORS.moss.light
  await setBadgeColors(container, onContainer)
  const text = unread > MAX_COUNT ? `${MAX_COUNT}+` : String(unread || '')
  await showOnIcon(text, getText('unread', String(unread)))
}

export const refreshIcon = async (): Promise<number | null> => {
  const run = ++latestRun
  await loadLanguage()
  const connection = await getConnection()
  if (!connection) {
    await showOnIcon('', getText('notConnected'))
    return null
  }
  const { data, problem } = await callApi<{ unread: number }>(
    connection,
    'counts',
    { isExpected: ({ unread }) => typeof unread === 'number' }
  )
  if (run !== latestRun) {
    return null
  }
  if (!problem) {
    await showCount(data.unread)
  } else if (problem === 'unreachable' || problem === 'tooMany') {
    await chrome.action.setTitle({ title: getText(problem) })
  } else {
    await setBadgeColors(LIGHT_COLORS.ERROR, LIGHT_COLORS.ON_COLOR)
    await showOnIcon('!', getText(problem))
  }
  return data?.unread ?? null
}
