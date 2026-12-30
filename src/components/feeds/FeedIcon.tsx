'use client'

import { Box } from '@mui/material'
import { CATEGORY_COLORS } from '@/constants/categories'
import { SMALL_RADIUS } from '@/constants/theme'
import { useImageFailure } from '@/hooks/articles/useImageFailure'
import type { FeedIconProps } from '@/types/components'

const TONES = Object.values(CATEGORY_COLORS)

const getTones = (title: string) => {
  let sum = 0
  for (const character of title) {
    sum = (sum * 31 + (character.codePointAt(0) ?? 0)) % 100_003
  }
  return TONES[sum % TONES.length]
}

const FeedIcon = ({ src, title, size = 16 }: FeedIconProps) => {
  const { hasFailed, imageProps } = useImageFailure()
  const box = {
    width: size,
    height: size,
    flexShrink: 0,
    borderRadius: SMALL_RADIUS,
  }
  if (src && !hasFailed) {
    return (
      <Box
        component='img'
        {...imageProps}
        src={src}
        alt=''
        width={size}
        height={size}
        loading='lazy'
        decoding='async'
        style={box}
        sx={theme => ({
          objectFit: 'contain',
          ...theme.applyStyles('dark', {
            filter:
              'drop-shadow(0 0 0.5px rgb(255 255 255 / 0.9)) drop-shadow(0 0 0.5px rgb(255 255 255 / 0.5))',
          }),
        })}
      />
    )
  }
  const tones = getTones(title)
  const color = `light-dark(${tones.light}, ${tones.dark})`

  return (
    <span
      aria-hidden
      style={{
        ...box,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.65,
        fontWeight: 700,
        lineHeight: 1,
        color,
        backgroundColor: `color-mix(in srgb, ${color} 22%, transparent)`,
      }}
    >
      {[...title.trim()][0]?.toUpperCase()}
    </span>
  )
}

export default FeedIcon
