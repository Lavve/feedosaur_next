import { callApi, type Problem } from './callApi'
import { type Connection, getConnection } from './connection'
import { refreshIcon } from './refreshIcon'

export const ADD_FEEDS = 'add-feeds'

export type AddRequest = {
  urls: string[]
  /** A name is a category that has to be created first. */
  category: number | string | null
}
export type AddStep = {
  url: string
  problem: Problem | 'categoryFailed' | null
}

const PROBLEMS_OF_ONE_FEED: AddStep['problem'][] = [
  null,
  'noFeed',
  'alreadyAdded',
]

const createCategory = async (connection: Connection, name: string) => {
  const { data, problem } = await callApi<{ id: number }>(
    connection,
    'categories',
    { body: { name }, isExpected: ({ id }) => typeof id === 'number' }
  )
  return {
    categoryId: data?.id ?? null,
    // The same answers mean something else for a feed
    problem: PROBLEMS_OF_ONE_FEED.includes(problem)
      ? problem && ('categoryFailed' as const)
      : problem,
  }
}

/** Runs in the background, since the popup closes when the user looks away. */
export const addFeeds = async (
  { urls, category }: AddRequest,
  onStep: (step: AddStep) => void
) => {
  const connection = await getConnection()
  if (!connection) {
    return
  }
  const { categoryId, problem } =
    typeof category === 'string'
      ? await createCategory(connection, category)
      : { categoryId: category, problem: null }
  if (problem) {
    onStep({ url: urls[0], problem })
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
