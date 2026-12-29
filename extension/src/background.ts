import { ADD_FEEDS, type AddRequest, addFeeds } from './addFeeds'
import { refreshIcon } from './refreshIcon'

const ALARM = 'refresh'
const REFRESH_MINUTES = 5

const start = async () => {
  await chrome.alarms.create(ALARM, { periodInMinutes: REFRESH_MINUTES })
  await refreshIcon()
}

const answer = (port: chrome.runtime.Port) => {
  if (port.name !== ADD_FEEDS) {
    return
  }
  let isOpen = true
  port.onDisconnect.addListener(() => {
    isOpen = false
  })
  port.onMessage.addListener(async (request: AddRequest) => {
    await addFeeds(request, step => {
      if (isOpen) {
        port.postMessage(step)
      }
    })
    port.disconnect()
  })
}

chrome.runtime.onConnect.addListener(answer)
chrome.runtime.onInstalled.addListener(start)
chrome.runtime.onStartup.addListener(start)
chrome.alarms.onAlarm.addListener(refreshIcon)
chrome.storage.onChanged.addListener(refreshIcon)
