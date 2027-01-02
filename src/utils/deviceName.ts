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

export const getDeviceName = (userAgent: string) => {
  const names = [find(BROWSERS, userAgent), find(SYSTEMS, userAgent)]
  return names.filter(Boolean).join(', ') || null
}

/** From the name, which may have been changed by the user. */
export const isPhoneName = (name: string) => /\b(?:Android|iOS)\b/i.test(name)

export const isComputerName = (name: string) =>
  /\b(?:Windows|ChromeOS|macOS|Linux)\b/i.test(name)
