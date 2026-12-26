import PlayCircle from '@mui/icons-material/PlayCircle'
import { Box, ButtonBase } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import type { YouTubePlayerProps } from '@/types/components'

const FILL = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  border: 0,
}

/** Only an image until it is pressed, since the player is large and slow. */
const YouTubePlayer = ({ videoId, title }: YouTubePlayerProps) => {
  const t = useTranslations('articles')
  const [isPlaying, setIsPlaying] = useState(false)
  return (
    <Box
      sx={{
        position: 'relative',
        aspectRatio: '16 / 9',
        mb: 2,
        borderRadius: 1,
        overflow: 'hidden',
        backgroundColor: 'common.black',
      }}
    >
      {isPlaying ? (
        <Box
          component='iframe'
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`}
          title={title}
          allow='autoplay; encrypted-media; fullscreen; picture-in-picture'
          sx={FILL}
        />
      ) : (
        <ButtonBase
          onClick={() => setIsPlaying(true)}
          aria-label={t('playVideo')}
          sx={FILL}
        >
          <Box
            component='img'
            src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
            alt=''
            referrerPolicy='no-referrer'
            sx={{ ...FILL, objectFit: 'cover' }}
          />
          <PlayCircle
            sx={{
              position: 'relative',
              fontSize: 72,
              color: 'common.white',
              filter: 'drop-shadow(0 1px 6px rgb(0 0 0 / 0.7))',
            }}
          />
        </ButtonBase>
      )}
    </Box>
  )
}

export default YouTubePlayer
