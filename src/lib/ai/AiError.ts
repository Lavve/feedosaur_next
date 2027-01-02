import { FeedError } from '@/lib/feeds/errors'

export class AiError extends FeedError {
  /** What the service says itself, such as that the account has no money. */
  readonly answer: string | null

  constructor(code: string, message: string, answer: string | null = null) {
    super(code, message)
    this.name = 'AiError'
    this.answer = answer
  }
}
