'use client'

import { Box } from '@mui/material'
import { CATEGORY_COLORS } from '@/constants/categories'
import { useImageFailure } from '@/hooks/articles/useImageFailure'
import type { FeedIconProps } from '@/types/components'

const TONES = Object.values(CATEGORY_COLORS)

/** Always the same color for the same name. */
const getTones = (title: string) => {
  let sum = 0
  for (const character of title) {
    sum = (sum * 31 + (character.codePointAt(0) ?? 0)) % 100_003
  }
  return TONES[sum % TONES.length]
}

/** The site's own icon, or the first letter of the feed's name. */
const FeedIcon = ({ src, title, size = 16 }: FeedIconProps) => {
  const { hasFailed, imageProps } = useImageFailure()
  const box = { width: size, height: size, flexShrink: 0, borderRadius: 3 }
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
          // Gives black icons an outline, or they would disappear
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
