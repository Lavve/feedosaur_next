// Shown by public/sw.js when the server cannot be reached. It is kept on the
// device together with the articles, by src/utils/offlineArticles.ts.

const CACHE = 'offline'
const DATA = '/offline-data.json'
const PAGE = '/offline.html'
const RETRY_MS = 5000
const ANSWER_MS = 5000

const get = id => document.getElementById(id)

let data = null
let openId = null
let listTop = 0
let isBack = false
let isLeaving = false

const setLook = ({ themeMode, colors }) => {
  const prefersDark = matchMedia('(prefers-color-scheme: dark)')
  const apply = () => {
    const isDark =
      themeMode === 'system' ? prefersDark.matches : themeMode === 'dark'
    const chosen = colors[isDark ? 'dark' : 'light']
    for (const [name, color] of Object.entries(chosen)) {
      document.documentElement.style.setProperty(`--${name}`, color)
    }
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light'
    document.querySelector('[name=theme-color]').content = chosen.background
  }
  apply()
  prefersDark.addEventListener('change', apply)
}

const getDetails = ({ feedTitle, sortAt }) =>
  [
    feedTitle,
    // Missing in what was saved by an older version
    new Date(sortAt).toLocaleDateString(
      ...(data.dateArguments ?? [data.language, { dateStyle: 'medium' }])
    ),
  ].join(' · ')

const createRow = article => {
  const row = document.createElement('li')
  const button = document.createElement('button')
  const title = document.createElement('span')
  const details = document.createElement('span')
  button.type = 'button'
  title.textContent = article.title
  title.lang = article.language ?? ''
  details.className = 'small'
  details.textContent = getDetails(article)
  button.append(title, details)
  button.addEventListener('click', () => {
    listTop = scrollY
    history.pushState({ offlineArticle: article.id }, '')
    show(article.id)
  })
  row.append(button)
  return row
}

const show = id => {
  const article = data.articles.find(item => item.id === id)
  const wasOpen = openId !== null
  openId = article ? id : null
  get('list').hidden = Boolean(article)
  get('article').hidden = !article
  if (article) {
    for (const name of ['article-title', 'content']) {
      get(name).lang = article.language ?? ''
    }
    get('article-title').textContent = article.title
    get('article-details').textContent = [getDetails(article), article.author]
      .filter(Boolean)
      .join(' · ')
    get('no-media').hidden = !article.hasMedia
    // Sanitized on the server before it was saved
    get('content').innerHTML = article.html ?? ''
    scrollTo(0, 0)
    get('article-title').focus({ preventScroll: true })
  } else if (wasOpen) {
    scrollTo(0, listTop)
  }
}

const reload = () => {
  if (location.pathname === PAGE) {
    location.replace('/')
  } else {
    location.reload()
  }
}

/** The step for the article is not one of the app's own. */
const goToApp = () => {
  if (openId === null) {
    reload()
  } else {
    isLeaving = true
    history.back()
  }
}

const hasContact = async () => {
  try {
    const { ok } = await fetch('/api/health', {
      cache: 'no-store',
      signal: AbortSignal.timeout(ANSWER_MS),
    })
    return ok
  } catch {
    return false
  }
}

const check = async () => {
  if (isBack || !(await hasContact())) {
    return
  }
  isBack = true
  get('to-app').hidden = false
  // Nobody is taken away from what they are reading
  if (openId === null) {
    reload()
  }
}

const retry = async () => {
  const { texts } = data
  get('retry').disabled = true
  get('status').textContent = texts.checking
  await check()
  if (!isBack) {
    get('status').textContent = texts.stillAway
    get('retry').disabled = false
  }
}

const start = async () => {
  const stored = await caches.match(DATA, { cacheName: CACHE })
  if (!stored) {
    return
  }
  data = await stored.json()
  const { texts, articles } = data
  document.documentElement.lang = data.language
  setLook(data.look)
  get('title').textContent = texts.title
  get('status').textContent = texts.text
  get('retry').textContent = texts.retry
  get('saved').textContent = texts.saved
  get('empty').textContent = texts.empty
  get('empty').hidden = articles.length > 0
  get('articles').hidden = articles.length === 0
  get('articles').append(...articles.map(createRow))
  get('back').textContent = texts.back
  get('to-app').textContent = texts.toApp
  get('no-media').textContent = texts.noMedia
  get('retry').addEventListener('click', retry)
  get('back').addEventListener('click', () => history.back())
  get('to-app').addEventListener('click', goToApp)
  show(history.state?.offlineArticle ?? null)
}

addEventListener('popstate', ({ state }) => {
  if (isLeaving || (isBack && !state?.offlineArticle)) {
    reload()
  } else {
    show(state?.offlineArticle ?? null)
  }
})
addEventListener('online', check)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    check()
  }
})
setInterval(() => {
  if (document.visibilityState === 'visible') {
    check()
  }
}, RETRY_MS)

start()
