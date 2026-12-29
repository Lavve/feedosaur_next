/**
 * Saved in the database, and `updates` is also read by deploy/auto-update.sh.
 * What an administrator can turn off for everyone.
 */
export const FEATURES = ['api', 'notifications', 'podcasts', 'updates'] as const
