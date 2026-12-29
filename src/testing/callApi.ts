import { NextRequest } from 'next/server'

type Route<P> = (
  request: NextRequest,
  context: { params: Promise<P> }
) => Promise<Response>

type Call<P> = { key: string; params: P; query?: string; body?: unknown }

export const callApi = async <P>(
  route: Route<P>,
  { key, params, query = '', body }: Call<P>
) => {
  const response = await route(
    new NextRequest(`https://example.com/api/v1${query}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { authorization: `Bearer ${key}` },
      body: typeof body === 'object' ? JSON.stringify(body) : undefined,
    }),
    { params: Promise.resolve(params) }
  )
  const text = await response.text()
  return { status: response.status, body: text ? JSON.parse(text) : null }
}
