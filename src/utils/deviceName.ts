/** Edge, Opera and Samsung also claim to be Chrome, so order matters. */
const BROWSERS: [RegExp, string][] = [
  [/Edg/, 'Edge'],
  [/OPR/, 'Opera'],
  [/SamsungBrowser/, 'Samsung Internet'],
  [/Firefox|FxiOS/, 'Firefox'],
  [/Chrome|CriOS/, 'Chrome'],
  [/Safari/, 'Safari'],
]

/** Android also claims to be Linux, and iPhone to be like Mac OS. */
const SYSTEMS: [RegExp, string][] = [
  [/Android/, 'Android'],
  [/iPhone|iPad/, 'iOS'],
  [/Windows/, 'Windows'],
  [/CrOS/, 'ChromeOS'],
  [/Mac OS/, 'macOS'],
  [/Linux/, 'Linux'],
]

const find = (list: [RegExp, string][], userAgent: string) =>
  list.find(([pattern]) => pattern.test(userAgent))?.[1]

/** Helps the user recognize a session, for example "Chrome on Android". */
export const getDeviceName = (userAgent: string) => {
  const names = [find(BROWSERS, userAgent), find(SYSTEMS, userAgent)]
  return names.filter(Boolean).join(' on ') || 'Unknown device'
}
