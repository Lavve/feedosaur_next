import { HOUR_MS, MINUTE_MS } from '@/constants/time'

export const LATEST_RELEASE_API_URL =
  'https://api.github.com/repos/Lavve/feedosaur_next/releases/latest'
export const LATEST_RELEASE_MAX_BYTES = 1024 * 1024
export const SERVICE_FILE = '/etc/systemd/system/feedosaur.service'
export const SET_UP_UPDATES_COMMAND = 'bash /opt/feedosaur/app/deploy/deploy.sh'
export const UPDATE_TIMER_FILE =
  '/etc/systemd/system/timers.target.wants/feedosaur-update.timer'
export const UPDATE_CHECK_INTERVAL_MS = 6 * HOUR_MS
export const UPDATE_CHECK_PAUSE_MS = 10 * MINUTE_MS
