const VIDEO_ID =
  /^https?:\/\/(?:(?:www\.|m\.)?youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([\w-]{11})/

export const getYouTubeId = (url: string | null | undefined) =>
  VIDEO_ID.exec(url ?? '')?.[1] ?? null
