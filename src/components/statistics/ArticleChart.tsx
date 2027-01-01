'use client'

import { Box, Tooltip, Typography } from '@mui/material'
import { useLocale, useTranslations } from 'next-intl'
import { SMALL_RADIUS } from '@/constants/theme'
import { useTimeSettings } from '@/providers/TimeProvider'
import type { ArticleChartProps } from '@/types/components'
import { formatDay } from '@/utils/dateFormat'

const ArticleChart = ({ days }: ArticleChartProps) => {
  const t = useTranslations('statistics')
  const locale = useLocale()
  const settings = useTimeSettings()
  const today = days[days.length - 1].day
  const highest = Math.max(...days.map(({ count }) => count))
  const getDayText = (day: number) =>
    formatDay(locale, settings, day, today, 'UTC')

  return (
    <Box sx={{ mt: 2 }}>
      <Typography
        variant='caption'
        color='secondary'
        aria-hidden
        sx={{ display: 'block', borderBottom: 1, borderColor: 'divider' }}
      >
        {t('highest', { count: highest })}
      </Typography>
      <Box
        component='ul'
        sx={{
          display: 'flex',
          height: 140,
          m: 0,
          p: 0,
          listStyle: 'none',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        {days.map(({ day, count }) => (
          <Tooltip
            key={day}
            title={t(day === today ? 'todaySoFar' : 'onDay', {
              day: getDayText(day),
              count,
            })}
            enterTouchDelay={0}
            disableInteractive
          >
            <Box
              component='li'
              sx={{
                flex: 1,
                px: '1px',
                display: 'flex',
                alignItems: 'flex-end',
                '&:hover': { backgroundColor: 'action.hover' },
              }}
            >
              <Box
                sx={{
                  width: '100%',
                  minHeight: count > 0 ? 2 : 0,
                  borderRadius: `${SMALL_RADIUS} ${SMALL_RADIUS} 0 0`,
                  backgroundColor: 'primary.main',
                  opacity: day === today ? 0.55 : 1,
                }}
                style={{ height: `${(count / highest) * 100}%` }}
              />
            </Box>
          </Tooltip>
        ))}
      </Box>
      <Typography
        variant='caption'
        color='secondary'
        component='div'
        aria-hidden
        sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}
      >
        <span>{getDayText(days[0].day)}</span>
        <span>{t('today')}</span>
      </Typography>
    </Box>
  )
}

export default ArticleChart
