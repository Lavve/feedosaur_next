import { LIGHT_COLORS, PRIMARY_COLORS } from '@/constants/theme'
import { callApi } from './callApi'
import { getConnection } from './connection'
import { getText } from './getText'

const ALARM = 'refresh'
const REFRESH_MINUTES = 5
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

const refresh = async () => {
  const run = ++latestRun
  const connection = await getConnection()
  if (!connection) {
    await showOnIcon('', getText('notConnected'))
    return
  }
  const { data, problem } = await callApi<{ unread: number }>(
    connection,
    'counts',
    ({ unread }) => typeof unread === 'number'
  )
  if (run !== latestRun) {
    return
  }
  if (!problem) {
    await showCount(data.unread)
  } else if (problem === 'unreachable') {
    await chrome.action.setTitle({ title: getText(problem) })
  } else {
    await setBadgeColors(LIGHT_COLORS.ERROR, LIGHT_COLORS.ON_COLOR)
    await showOnIcon('!', getText(problem))
  }
}

const start = async () => {
  await chrome.alarms.create(ALARM, { periodInMinutes: REFRESH_MINUTES })
  await refresh()
}

const openFeedosaur = async () => {
  const connection = await getConnection()
  const hasProblem = (await chrome.action.getBadgeText({})) === '!'
  if (!connection || hasProblem) {
    await chrome.runtime.openOptionsPage()
    return
  }
  await chrome.tabs.create({ url: connection.server })
  await refresh()
}

chrome.runtime.onInstalled.addListener(start)
chrome.runtime.onStartup.addListener(start)
chrome.alarms.onAlarm.addListener(refresh)
chrome.storage.onChanged.addListener(refresh)
chrome.action.onClicked.addListener(openFeedosaur)
