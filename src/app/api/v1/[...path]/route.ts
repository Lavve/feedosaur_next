import { apiError } from '@/lib/api/apiError'

const answer = () => apiError('not_found')

export {
  answer as DELETE,
  answer as GET,
  answer as PATCH,
  answer as POST,
  answer as PUT,
}
