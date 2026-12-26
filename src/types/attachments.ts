export type AttachmentKind = 'image' | 'video' | 'audio' | 'file'

/** A file that the feed sends with an article, outside of the text. */
export type Attachment = {
  kind: AttachmentKind
  url: string
  name: string
  /** For example MP4. */
  format: string | null
  bytes: number | null
  seconds: number | null
  /** The image of a video before it starts. */
  posterUrl: string | null
}
