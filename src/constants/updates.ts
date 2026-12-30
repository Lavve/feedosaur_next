import { HOUR_MS, MINUTE_MS } from '@/constants/time'

export const LATEST_RELEASE_API_URL =
  'https://api.github.com/repos/Lavve/feedosaur_next/releases/latest'
export const LATEST_RELEASE_MAX_BYTES = 1024 * 1024
export const SERVICE_FILE = '/etc/systemd/system/feedosaur.service'
export const SET_UP_UPDATES_COMMAND = 'bash /opt/feedosaur/app/deploy/deploy.sh'
export const UPDATE_TIMER_FILE =
  '/etc/systemd/system/timers.target.wants/feedosaur-update.timer'
export const UPDATE_REQUEST_UNIT_FILE =
  '/etc/systemd/system/multi-user.target.wants/feedosaur-update.path'
/** The same paths are in the files in deploy/. */
export const UPDATE_REQUEST_FILE = '/var/lib/feedosaur/update-now'
export const UPDATE_STATUS_FILE = '/opt/feedosaur/update-status'
export const UPDATE_STEP_FILE = '/opt/feedosaur/update-step'
/** The same names are in deploy/deploy.sh. */
export const UPDATE_STEPS = [
  'getting',
  'installing',
  'building',
  'restarting',
] as const
export const UPDATE_REQUEST_MAX_WAIT_MS = MINUTE_MS
export const UPDATE_MAX_DURATION_MS = HOUR_MS
export const UPDATE_PROGRESS_POLL_MS = 3000
export const UPDATE_CHECK_INTERVAL_MS = 6 * HOUR_MS
export const UPDATE_RETRY_MS = 10 * MINUTE_MS
export const UPDATE_CHECK_PAUSE_MS = 10 * MINUTE_MS
/** Why a version does not start is in the logs of the app and the worker. */
export const UPDATE_LOG_COMMANDS = {
  ignored: 'systemctl status feedosaur-update.path',
  notBuilt: 'journalctl -u feedosaur-update -n 100 --no-pager',
  notStarted: "journalctl -u 'feedosaur*' -n 200 --no-pager",
}
