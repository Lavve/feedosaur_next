import { ADD_FEEDS, type AddRequest, type AddStep } from './addFeeds'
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

const NEW_CATEGORY = 'new'
const CATEGORY_NAME_MAX_LENGTH = 40

const form = find<HTMLFormElement>('form')
const feedList = find('feeds')
const categoryField = find<HTMLSelectElement>('category')
const newCategoryField = find<HTMLInputElement>('new-category')
const addButton = find<HTMLButtonElement>('add')
const statusText = find('status')
const errorText = find('error')
const fields = find<HTMLFieldSetElement>('fields')
const allBox = find<HTMLInputElement>('all')

let feeds: Feed[] = []
let categories: Category[] = []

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
  const box = document.createElement('input')
  box.type = 'checkbox'
  box.value = feed.url
  box.checked = isChosen
  box.disabled = feed.isAdded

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
  label.append(box, texts)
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

const getBoxes = () => [
  ...feedList.querySelectorAll<HTMLInputElement>('input:enabled'),
]

const getChosenUrls = () =>
  getBoxes()
    .filter(box => box.checked)
    .map(box => box.value)

const hasNewCategory = () => categoryField.value === NEW_CATEGORY

const getNewName = () => newCategoryField.value.trim()

const findCategory = (name: string) =>
  categories.find(
    category => category.name.toLowerCase() === name.toLowerCase()
  )

/** The server refuses a name that is taken, but the user means that one. */
const getChosenCategory = () =>
  hasNewCategory()
    ? (findCategory(getNewName())?.id ?? getNewName())
    : Number(categoryField.value) || null

const updateChoices = () => {
  const count = getChosenUrls().length
  const total = getBoxes().length
  allBox.checked = count === total
  allBox.indeterminate = count > 0 && count < total
  addButton.disabled = count === 0 || (hasNewCategory() && !getNewName())
  addButton.textContent =
    count > 1 ? getText('addCount', String(count)) : getText('add')
}

const showAddress = (address: string) => {
  const { host, pathname } = new URL(address)
  find('address').textContent = host + pathname.replace(/\/$/, '')
  find('summary').hidden = false
}

const showFeeds = (chosenUrls: string[]) => {
  const added = feeds.filter(({ isAdded }) => isAdded).length
  const counts = [
    feeds.length === 1
      ? getText('oneFeed')
      : getText('feedCount', String(feeds.length)),
  ]
  if (added > 0) {
    counts.push(getText('alreadyCount', String(added)))
  }
  find('counts').textContent = counts.join(' · ')
  feedList.replaceChildren(
    ...feeds.map(feed => createChoice(feed, chosenUrls.includes(feed.url)))
  )
  find('all-row').hidden = getBoxes().length < 2
  updateChoices()
}

const showCategories = (chosen: number | null) => {
  categoryField.replaceChildren(
    new Option(getText('noCategory'), ''),
    ...categories.map(({ id, name }) => new Option(name, String(id))),
    new Option(getText('newCategory'), NEW_CATEGORY)
  )
  categoryField.value = String(chosen ?? '')
  newCategoryField.hidden = true
  newCategoryField.value = ''
}

const chooseCategory = () => {
  newCategoryField.hidden = !hasNewCategory()
  updateChoices()
  if (hasNewCategory()) {
    newCategoryField.focus()
  }
}

const sendFeeds = (
  request: AddRequest,
  onStep: (steps: AddStep[]) => void
): Promise<AddStep[]> =>
  new Promise(resolve => {
    const steps: AddStep[] = []
    const port = chrome.runtime.connect({ name: ADD_FEEDS })
    port.onMessage.addListener((step: AddStep) => {
      steps.push(step)
      onStep(steps)
    })
    port.onDisconnect.addListener(() => resolve(steps))
    port.postMessage(request)
  })

const getTitles = (urls: string[]) =>
  feeds.filter(({ url }) => urls.includes(url)).map(({ title }) => title)

const showResult = async (urls: string[], steps: AddStep[]) => {
  const added = steps
    .filter(({ problem }) => problem === null || problem === 'alreadyAdded')
    .map(({ url }) => url)
  const failed = urls.filter(url => !added.includes(url))
  feeds = feeds.map(feed =>
    added.includes(feed.url) ? { ...feed, isAdded: true } : feed
  )
  showFeeds(failed)
  window.scrollTo(0, 0)
  if (failed.length > 0) {
    const problem =
      steps.findLast(({ url }) => failed.includes(url))?.problem ??
      'unreachable'
    errorText.textContent =
      problem === 'noFeed' || problem === 'alreadyAdded'
        ? getText('notAdded', getTitles(failed).join(', '))
        : getText(problem)
  } else {
    form.hidden = getBoxes().length === 0
    statusText.textContent =
      added.length === 1
        ? getText('added', ...getTitles(added))
        : getText('addedCount', String(added.length))
  }
  await showUnread()
}

const setIsAdding = (isAdding: boolean) => {
  for (const field of [fields, categoryField, newCategoryField, addButton]) {
    field.disabled = isAdding
  }
}

/** It exists even if the feeds could not be added, so it is chosen from then on. */
const showNewCategory = async (connection: Connection) => {
  categories = await getCategories(connection)
  const created = findCategory(getNewName())
  if (created) {
    showCategories(created.id)
  }
}

const add = async (connection: Connection) => {
  const urls = getChosenUrls()
  const showProgress = (done: number) => {
    addButton.textContent = getText(
      'adding',
      String(Math.min(done + 1, urls.length)),
      String(urls.length)
    )
  }
  showError(null)
  const category = getChosenCategory()
  setIsAdding(true)
  showProgress(0)
  const steps = await sendFeeds({ urls, category }, ({ length }) =>
    showProgress(length)
  )
  setIsAdding(false)
  if (hasNewCategory()) {
    await showNewCategory(connection)
  }
  await showResult(urls, steps)
}

const start = async () => {
  await fillTexts()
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
  feedList.addEventListener('change', updateChoices)
  categoryField.addEventListener('change', chooseCategory)
  newCategoryField.addEventListener('input', updateChoices)
  newCategoryField.maxLength = CATEGORY_NAME_MAX_LENGTH
  newCategoryField.placeholder = getText('categoryName')
  newCategoryField.ariaLabel = getText('categoryName')
  allBox.addEventListener('change', () => {
    for (const box of getBoxes()) {
      box.checked = allBox.checked
    }
    updateChoices()
  })
  showUnread()

  const address = await getPageAddress(connection)
  if (!address) {
    statusText.textContent = getText('notAPage')
    return
  }
  showAddress(address)
  statusText.textContent = getText('searching')
  const [{ data, problem }, found] = await Promise.all([
    findFeeds(connection, address),
    getCategories(connection),
  ])
  if (problem) {
    showError(problem)
    return
  }
  feeds = data.feeds
  categories = found
  const first = feeds.find(({ isAdded }) => !isAdded)
  statusText.textContent = first ? '' : getText('alreadyAdded')
  form.hidden = !first
  showCategories(null)
  showFeeds(first ? [first.url] : [])
  addButton.focus()
}

start()
