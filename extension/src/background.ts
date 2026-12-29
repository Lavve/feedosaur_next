import { refreshIcon } from './refreshIcon'

const ALARM = 'refresh'
const REFRESH_MINUTES = 5

const start = async () => {
  await chrome.alarms.create(ALARM, { periodInMinutes: REFRESH_MINUTES })
  await refreshIcon()
}

chrome.runtime.onInstalled.addListener(start)
chrome.runtime.onStartup.addListener(start)
chrome.alarms.onAlarm.addListener(refreshIcon)
chrome.storage.onChanged.addListener(refreshIcon)
