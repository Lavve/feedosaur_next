import { execFileSync, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:net'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { setTimeout as sleep } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'

const TIME_LIMIT_MS = 90_000
const WAIT_MS = 10_000
/** Browsers refuse some ports, and this is the last of them. */
const LAST_REFUSED_PORT = 10_080
const PASSWORD = 'made-up-password'
const PHONE = { width: 390, height: 844, mobile: true }
const DESKTOP = { width: 1280, height: 900, mobile: false }
const VIEWS = [
  { name: 'phone-light-sv', ...PHONE, theme: 'light', language: 'sv' },
  { name: 'phone-dark-sv', ...PHONE, theme: 'dark', language: 'sv' },
  { name: 'desktop-light-en', ...DESKTOP, theme: 'light', language: 'en' },
  { name: 'desktop-dark-sv', ...DESKTOP, theme: 'dark', language: 'sv' },
]
const CHROME = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find(file => file && existsSync(file))

const [folder, checkFile] = process.argv.slice(2)
if (!folder || !checkFile) {
  throw new Error('Usage: node run.mjs <folder from prepare.mjs> <check.mjs>')
}
if (!CHROME) {
  throw new Error('Chrome was not found. Set CHROME_PATH')
}
const app = path.resolve(folder)
if (!existsSync(path.join(app, '.try-in-browser'))) {
  throw new Error(`${app} is not made by prepare.mjs`)
}
const dataDir = path.join(app, 'data')
const profile = path.join(app, 'chrome')
const shots = path.join(app, 'shots')

const started = []
const start = (command, args, options) => {
  const child = spawn(command, args, { stdio: 'ignore', ...options })
  started.push(child)
}
const stop = () => {
  for (const { pid } of started) {
    try {
      if (process.platform === 'win32') {
        execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], {
          stdio: 'ignore',
        })
      } else {
        process.kill(pid)
      }
    } catch {
      // It has already stopped
    }
  }
}
const finish = code => {
  stop()
  process.exit(code)
}
process.on('SIGINT', () => finish(1))

const getFreePort = async () => {
  const server = createServer()
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  await new Promise(resolve => server.close(resolve))
  return port > LAST_REFUSED_PORT ? port : getFreePort()
}

const waitFor = async (what, check) => {
  const end = Date.now() + WAIT_MS
  while (Date.now() < end) {
    const result = await Promise.resolve()
      .then(check)
      .catch(() => null)
    if (result) {
      return result
    }
    await sleep(100)
  }
  throw new Error(`Waited too long for ${what}`)
}

const fillDatabase = async db => {
  const { hashPassword } = await import(
    pathToFileURL(path.join(app, 'src/lib/auth/password.ts')).href
  )
  const now = Date.now()
  const insert = (table, row) =>
    Number(
      db
        .prepare(
          `INSERT INTO ${table} (${Object.keys(row)}) VALUES (${Object.keys(row).map(() => '?')})`
        )
        .run(...Object.values(row)).lastInsertRowid
    )
  const feeds = ['Example News', 'A feed with a rather long name'].map(
    (title, index) =>
      insert('feeds', {
        url: `https://example.com/${index}/feed`,
        title,
        next_fetch_at: now + 1e10,
        last_fetched_at: now,
        created_at: now,
      })
  )
  for (const [index, feedId] of feeds.entries()) {
    for (const number of [1, 2, 3]) {
      const time = now - (index * 3 + number) * 3_600_000
      insert('articles', {
        feed_id: feedId,
        guid: String(number),
        url: `https://example.com/${index}/${number}`,
        title: `Article ${number} in feed ${index + 1}`,
        content_html: '<p>Some made-up text.</p>',
        published_at: time,
        sort_at: time,
        first_seen_at: time,
      })
    }
  }
  const password_hash = await hashPassword(PASSWORD)
  const users = VIEWS.map(({ name, theme, language }) => {
    const email = `${name}@example.com`
    const id = insert('users', {
      email,
      name: 'Rex',
      password_hash,
      role: 'admin',
      settings: JSON.stringify({ themeMode: theme, language }),
      created_at: now,
    })
    insert('sessions', {
      token_hash: createHash('sha256').update(name).digest('hex'),
      user_id: id,
      created_at: now,
      last_seen_at: now,
      expires_at: now + 1e9,
    })
    const categoryId = insert('categories', { user_id: id, name: 'News' })
    const subscriptionIds = feeds.map((feedId, index) =>
      insert('subscriptions', {
        user_id: id,
        feed_id: feedId,
        category_id: index === 0 ? categoryId : null,
        unread_from: 0,
        created_at: now,
      })
    )
    return { id, email, password: PASSWORD, categoryId, subscriptionIds }
  })
  // The worker is not started, and the app would warn about it
  db.prepare('INSERT OR REPLACE INTO app_settings VALUES (?, ?, ?)').run(
    'worker.lastSeenAt',
    String(now + 1e9),
    now
  )
  return { users, insert }
}

const connect = async () => {
  const [port, address] = await waitFor('Chrome', async () => {
    const text = await readFile(path.join(profile, 'DevToolsActivePort'), 'utf8')
    return text.includes('\n') && text.trim().split('\n')
  })
  const socket = new WebSocket(`ws://127.0.0.1:${port}${address}`)
  await new Promise((resolve, reject) => {
    socket.onopen = resolve
    socket.onerror = reject
  })
  const waiting = new Map()
  const errors = []
  let lastId = 0
  socket.onmessage = ({ data }) => {
    const { id, error, result, method, params } = JSON.parse(data)
    if (id) {
      const { resolve, reject } = waiting.get(id)
      waiting.delete(id)
      error ? reject(new Error(error.message)) : resolve(result)
    } else if (method === 'Runtime.exceptionThrown') {
      const { exception, text } = params.exceptionDetails
      errors.push(exception?.description ?? text)
    }
  }
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      waiting.set(++lastId, { resolve, reject })
      socket.send(JSON.stringify({ id: lastId, method, params, sessionId }))
    })
  return { send, errors }
}

const openTab = async (send, { width, height, mobile }) => {
  const { browserContextId } = await send('Target.createBrowserContext')
  const { targetId } = await send('Target.createTarget', {
    url: 'about:blank',
    browserContextId,
  })
  const { sessionId } = await send('Target.attachToTarget', {
    targetId,
    flatten: true,
  })
  const call = (method, params) => send(method, params, sessionId)
  await call('Page.enable')
  await call('Runtime.enable')
  await call('Network.enable')
  await call('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    mobile,
    deviceScaleFactor: 1,
  })
  await call('Emulation.setTouchEmulationEnabled', { enabled: mobile })
  return call
}

const saveShot = async (call, name) => {
  const { data } = await call('Page.captureScreenshot')
  const file = path.join(shots, `${name}.png`)
  await writeFile(file, data, 'base64')
  return file
}

/**
 * What a check can do in one window. A target is a CSS selector, or
 * `text=Save` for a button, link or choice with exactly that text or label.
 */
const createView = async (send, address, view, user) => {
  const call = await openTab(send, view)
  await call('Network.setCookie', {
    name: 'feedosaur_session',
    value: view.name,
    url: address,
  })
  // The settings of the user do not count on pages where nobody is signed in
  await call('Network.setExtraHTTPHeaders', {
    headers: { 'Accept-Language': view.language },
  })
  await call('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-color-scheme', value: view.theme }],
  })

  const run = async expression => {
    const { result, exceptionDetails } = await call('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    })
    if (exceptionDetails) {
      throw new Error(exceptionDetails.exception?.description)
    }
    return result.value
  }

  const findPlace = target =>
    waitFor(`${target} in ${view.name}`, () =>
      run(`(() => {
        const target = ${JSON.stringify(target)}
        const isShown = element => element.getClientRects().length > 0
        const text = target.startsWith('text=') && target.slice(5)
        const found = [...document.querySelectorAll(
          text ? 'button, a, [role=option], [role=menuitem], [role=tab], label' : target
        )].filter(isShown).filter(element => !text ||
          element.innerText.trim() === text || element.ariaLabel === text)
        // A dialog is last, and covers what has the same text below it
        const element = text ? found.at(-1) : found[0]
        if (!element || element.disabled) return null
        element.scrollIntoView({ block: 'center' })
        const { x, y, width, height } = element.getBoundingClientRect()
        return { x: x + width / 2, y: y + height / 2 }
      })()`)
    )

  const click = async target => {
    const place = await findPlace(target)
    for (const type of ['mousePressed', 'mouseReleased']) {
      await call('Input.dispatchMouseEvent', {
        type,
        ...place,
        button: 'left',
        clickCount: 1,
      })
    }
    await sleep(400)
  }

  return {
    ...view,
    user,
    run,
    click,
    /** Any command of the Chrome DevTools Protocol. */
    call,
    go: async page => {
      await call('Page.navigate', { url: address + page })
      await waitFor(`${page} in ${view.name}`, () =>
        run(`document.readyState === 'complete' &&
          !document.querySelector('.MuiSkeleton-root') &&
          Boolean(document.querySelector('main, form'))`)
      )
      // React has to take over the page before it can be used
      await sleep(700)
    },
    type: async (target, text) => {
      await click(target)
      await run('document.activeElement.select?.()')
      await call('Input.insertText', { text })
      await sleep(200)
    },
    press: async key => {
      for (const type of ['keyDown', 'keyUp']) {
        await call('Input.dispatchKeyEvent', {
          type,
          key,
          code: key,
          windowsVirtualKeyCode: { Enter: 13, Escape: 27, Tab: 9 }[key] ?? 0,
          ...(key === 'Enter' && type === 'keyDown' && { text: '\r' }),
        })
      }
      await sleep(400)
    },
    waitFor: expression =>
      waitFor(`${expression} in ${view.name}`, () => run(expression)),
    /** Shows what happens while something loads. Zero is normal again. */
    slowDown: latency =>
      call('Network.emulateNetworkConditions', {
        offline: false,
        latency,
        downloadThroughput: -1,
        uploadThroughput: -1,
      }),
    isTooWide: () => run('document.documentElement.scrollWidth > innerWidth'),
    shot: name => saveShot(call, `${name}-${view.name}`),
  }
}

/** All windows in one picture, so that there is only one to look at. */
const createSheet = send => async name => {
  const images = await Promise.all(
    VIEWS.map(async view => ({
      ...view,
      data: await readFile(path.join(shots, `${name}-${view.name}.png`), 'base64'),
    }))
  )
  const gap = 8
  const width = images.reduce((sum, image) => sum + image.width + gap, 0)
  const height = Math.max(...images.map(image => image.height))
  const call = await openTab(send, { width, height, mobile: false })
  const { frameTree } = await call('Page.getFrameTree')
  await call('Page.setDocumentContent', {
    frameId: frameTree.frame.id,
    html: `<body style="margin:0;display:flex;align-items:start;gap:${gap}px;background:#888">${images
      .map(({ data }) => `<img src="data:image/png;base64,${data}">`)
      .join('')}`,
  })
  await sleep(500)
  console.log(`Look at ${await saveShot(call, name)}`)
}

const main = async () => {
  for (const old of [dataDir, profile, shots]) {
    await rm(old, { recursive: true, force: true, maxRetries: 5 })
  }
  await mkdir(shots, { recursive: true })
  await mkdir(dataDir)
  const port = await getFreePort()
  const address = `http://localhost:${port}`
  start(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'start', '-p', String(port)],
    { cwd: app, env: { ...process.env, DATA_DIR: dataDir } }
  )
  start(CHROME, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--no-first-run',
    'about:blank',
  ])
  // The first answer also means that the database has its tables
  await waitFor('the app', async () => (await fetch(`${address}/login`)).ok)
  const db = new DatabaseSync(path.join(dataDir, 'feedosaur.db'), {
    timeout: 5000,
  })
  const { users, insert } = await fillDatabase(db)
  const { send, errors } = await connect()
  const views = await Promise.all(
    VIEWS.map((view, index) => createView(send, address, view, users[index]))
  )
  const { default: check } = await import(
    pathToFileURL(path.resolve(checkFile)).href
  )
  const sheet = createSheet(send)
  try {
    await check({ views, db, insert, address, sheet, sleep })
  } catch (error) {
    await Promise.all(views.map(({ shot }) => shot('failed')))
    await sheet('failed')
    throw error
  }
  if (errors.length > 0) {
    throw new Error(`Errors in the browser:\n${errors.join('\n')}`)
  }
}

setTimeout(() => {
  console.error('Took too long')
  finish(1)
}, TIME_LIMIT_MS)
main().then(
  () => finish(0),
  error => {
    console.error(error)
    finish(1)
  }
)
