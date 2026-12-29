import { callApi } from './callApi'
import { type Connection, getConnection } from './connection'
import { getServer } from './getServer'
import { getText, type TextKey } from './getText'
import { fillTexts, find } from './page'
import { refreshIcon } from './refreshIcon'

type Feed = {
  url: string
  title: string
  latestTitles: string[]
  isAdded: boolean
}

type Category = { id: number; name: string }

const form = find<HTMLFormElement>('form')
const feedList = find('feeds')
const categoryField = find<HTMLSelectElement>('category')
const addButton = find<HTMLButtonElement>('add')
const statusText = find('status')
const errorText = find('error')

const showError = (key: TextKey | null) => {
  statusText.textContent = ''
  errorText.textContent = key && getText(key)
}

const createText = (className: string, text: string) => {
  const element = document.createElement('span')
  element.className = className
  element.textContent = text
  return element
}

const createChoice = (feed: Feed, isChosen: boolean) => {
  const radio = document.createElement('input')
  radio.type = 'radio'
  radio.name = 'feed'
  radio.value = feed.url
  radio.checked = isChosen
  radio.disabled = feed.isAdded

  const texts = document.createElement('span')
  texts.append(createText('title', feed.title))
  const [latest] = feed.latestTitles
  if (feed.isAdded) {
    texts.append(createText('help', getText('isAdded')))
  } else if (latest) {
    texts.append(createText('help', getText('latest', latest)))
  }

  const label = document.createElement('label')
  label.className = 'choice'
  label.append(radio, texts)
  return label
}

const showUnread = async () => {
  const unread = await refreshIcon()
  if (unread !== null) {
    find('unread').textContent = getText('unreadCount', String(unread))
  }
}

const getPageAddress = async ({ server }: Connection) => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  const address = tab?.url ?? ''
  const site = /^https?:/.test(address) ? getServer(address) : null
  return site && site !== server ? address : null
}

const findFeeds = (connection: Connection, url: string) =>
  callApi<{ feeds: Feed[] }>(connection, 'feeds/find', {
    body: { url },
    isExpected: ({ feeds }) => Array.isArray(feeds),
  })

const getCategories = async (connection: Connection) => {
  const { data } = await callApi<{ categories: Category[] }>(
    connection,
    'categories',
    { isExpected: ({ categories }) => Array.isArray(categories) }
  )
  return data?.categories ?? []
}

const showForm = (feeds: Feed[], categories: Category[]) => {
  const chosen = feeds.find(feed => !feed.isAdded)
  feedList.append(...feeds.map(feed => createChoice(feed, feed === chosen)))
  categoryField.append(
    ...categories.map(({ id, name }) => new Option(name, String(id)))
  )
  find('category-row').hidden = categories.length === 0
  statusText.textContent = ''
  form.hidden = false
  addButton.focus()
}

const add = async (connection: Connection) => {
  const chosen = form.querySelector<HTMLInputElement>('input:checked')
  if (!chosen) {
    return
  }
  showError(null)
  addButton.disabled = true
  addButton.textContent = getText('adding')
  const { data, problem } = await callApi<{ title: string }>(
    connection,
    'feeds',
    {
      body: {
        url: chosen.value,
        categoryId: Number(categoryField.value) || null,
      },
      isExpected: ({ title }) => typeof title === 'string',
    }
  )
  addButton.disabled = false
  addButton.textContent = getText('add')
  if (problem) {
    showError(problem)
    return
  }
  form.hidden = true
  statusText.textContent = getText('added', data.title)
  await showUnread()
}

const start = async () => {
  fillTexts()
  const connection = await getConnection()
  if (!connection) {
    await chrome.runtime.openOptionsPage()
    window.close()
    return
  }
  find<HTMLAnchorElement>('open').href = connection.server
  find('settings').addEventListener('click', () =>
    chrome.runtime.openOptionsPage()
  )
  form.addEventListener('submit', event => {
    event.preventDefault()
    add(connection)
  })
  showUnread()

  const address = await getPageAddress(connection)
  if (!address) {
    statusText.textContent = getText('notAPage')
    return
  }
  statusText.textContent = getText('searching')
  const [{ data, problem }, categories] = await Promise.all([
    findFeeds(connection, address),
    getCategories(connection),
  ])
  if (problem) {
    showError(problem)
  } else if (data.feeds.every(({ isAdded }) => isAdded)) {
    statusText.textContent = getText('alreadyAdded')
  } else {
    showForm(data.feeds, categories)
  }
}

start()
