import { callApi } from './callApi'
import {
  type Connection,
  getConnection,
  removeAccess,
  removeConnection,
  requestAccess,
  saveConnection,
} from './connection'
import { getServer } from './getServer'
import {
  chooseLanguage,
  getChosenLanguage,
  getText,
  type TextKey,
} from './getText'
import { fillTexts, find } from './page'

const form = find<HTMLFormElement>('form')
const serverField = find<HTMLInputElement>('server')
const keyField = find<HTMLInputElement>('key')
const connectButton = find<HTMLButtonElement>('connect')
const connected = find('connected')
const errorText = find('error')
const languageField = find<HTMLSelectElement>('language')

let error: TextKey | null = null

const showError = (key: TextKey | null) => {
  error = key
  errorText.textContent = key && getText(key)
}

const getAccount = (connection: Pick<Connection, 'server' | 'key'>) =>
  callApi<{ user: { name: string } }>(connection, 'me', {
    isExpected: ({ user }) => typeof user?.name === 'string',
  })

const updateButton = () => {
  connectButton.disabled = !serverField.value.trim() || !keyField.value.trim()
}

const showConnection = (connection: Connection | null) => {
  form.hidden = connection !== null
  connected.hidden = connection === null
  if (connection) {
    const link = find<HTMLAnchorElement>('connected-server')
    link.href = connection.server
    link.textContent = connection.server
    find('connected-user').textContent = connection.userName
  }
}

const connect = async (): Promise<TextKey | null> => {
  const server = getServer(serverField.value)
  if (!server) {
    return 'invalidServer'
  }
  // Must come before anything that is waited for, or the browser refuses to ask
  if (!(await requestAccess(server))) {
    return 'notAllowed'
  }
  const key = keyField.value.trim()
  const { data, problem } = await getAccount({ server, key })
  if (problem) {
    await removeAccess(server)
    return problem
  }
  const connection = { server, key, userName: data.user.name }
  await saveConnection(connection)
  form.reset()
  showConnection(connection)
  find('disconnect').focus()
  return null
}

const disconnect = async () => {
  const connection = await getConnection()
  await removeConnection()
  if (connection) {
    await removeAccess(connection.server)
    serverField.value = connection.server
  }
  showError(null)
  showConnection(null)
  updateButton()
  keyField.focus()
}

const showTexts = async () => {
  await fillTexts()
  document.title = `${getText('settings')} · Feedosaur`
  showError(error)
}

const start = async () => {
  languageField.value = (await getChosenLanguage()) ?? ''
  await showTexts()
  const connection = await getConnection()
  showConnection(connection)
  if (connection) {
    showError((await getAccount(connection)).problem)
  }
}

form.addEventListener('input', updateButton)
form.addEventListener('submit', async event => {
  event.preventDefault()
  showError(null)
  connectButton.disabled = true
  showError(await connect().catch(() => 'unreachable' as const))
  updateButton()
})
languageField.addEventListener('change', async () => {
  await chooseLanguage(languageField.value)
  await showTexts()
})
find('disconnect').addEventListener('click', disconnect)
start()
