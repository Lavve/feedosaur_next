import type { Article } from '@/types/articles'
import type { Attachment } from '@/types/attachments'
import type { Track } from '@/types/player'

export const createTrack = (
  article: Article,
  sound: Attachment,
  position: number,
  isOnlyOne: boolean
): Track => ({
  articleId: article.id,
  url: sound.url,
  title: isOnlyOne ? article.title : sound.name,
  feedTitle: article.feedTitle,
  imageUrl: article.imageUrl,
  seconds: sound.seconds,
  position,
})
