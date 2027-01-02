import type {
  ArticleAction,
  ArticleButtons,
  ReadingSettings,
} from '@/types/userSettings'

/** The button in the corner is not shown below the article as well. */
export const getArticleButtons = (
  {
    cornerButton,
    hasReadButton,
    hasSaveButton,
    hasFilterButton,
    hasOpenButton,
    hasSummaryButton,
  }: ReadingSettings,
  canSummarize: boolean
): ArticleButtons => {
  const choices: [ArticleAction, boolean][] = [
    ['read', hasReadButton],
    ['save', hasSaveButton],
    ['filter', hasFilterButton],
    ['open', hasOpenButton],
    ['summarize', hasSummaryButton && canSummarize],
  ]
  return {
    corner:
      cornerButton === 'summarize' && !canSummarize ? 'nothing' : cornerButton,
    below: choices.flatMap(([action, isOn]) =>
      isOn && action !== cornerButton ? action : []
    ),
  }
}
