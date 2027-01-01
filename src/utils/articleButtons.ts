import type {
  ArticleAction,
  ArticleButtons,
  ReadingSettings,
} from '@/types/userSettings'

/** The button in the corner is not shown below the article as well. */
export const getArticleButtons = ({
  cornerButton,
  hasReadButton,
  hasSaveButton,
  hasFilterButton,
  hasOpenButton,
}: ReadingSettings): ArticleButtons => {
  const choices: [ArticleAction, boolean][] = [
    ['read', hasReadButton],
    ['save', hasSaveButton],
    ['filter', hasFilterButton],
    ['open', hasOpenButton],
  ]
  return {
    corner: cornerButton,
    below: choices.flatMap(([action, isOn]) =>
      isOn && action !== cornerButton ? action : []
    ),
  }
}
