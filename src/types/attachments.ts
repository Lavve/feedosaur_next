export type AttachmentKind = 'image' | 'video' | 'audio' | 'file'

export type Attachment = {
  kind: AttachmentKind
  url: string
  name: string
  format: string | null
  bytes: number | null
  seconds: number | null
  posterUrl: string | null
}
