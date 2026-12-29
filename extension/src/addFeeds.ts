import { callApi, type Problem } from './callApi'
import { getConnection } from './connection'
import { refreshIcon } from './refreshIcon'

export const ADD_FEEDS = 'add-feeds'

export type AddRequest = { urls: string[]; categoryId: number | null }
export type AddStep = { url: string; problem: Problem | null }

const PROBLEMS_OF_ONE_FEED: (Problem | null)[] = [
  null,
  'noFeed',
  'alreadyAdded',
]

/** Runs in the background, since the popup closes when the user looks away. */
export const addFeeds = async (
  { urls, categoryId }: AddRequest,
  onStep: (step: AddStep) => void
) => {
  const connection = await getConnection()
  if (!connection) {
    return
  }
  for (const url of urls) {
    const { problem } = await callApi<{ id: number }>(connection, 'feeds', {
      body: { url, categoryId },
      isExpected: ({ id }) => typeof id === 'number',
    })
    onStep({ url, problem })
    if (!PROBLEMS_OF_ONE_FEED.includes(problem)) {
      return
    }
    await refreshIcon()
  }
}
