// Longer codes are allowed by the standard, but are words such as "English"
const CODE = /^(?!(?:mul|und|zxx)\b)[a-z]{2,3}(?:-|$)/i

const toLanguage = (value: string | undefined) => {
  const code = value?.trim().replaceAll('_', '-') ?? ''
  if (!CODE.test(code)) {
    return null
  }
  try {
    return new Intl.Locale(code).baseName
  } catch {
    return null
  }
}

/** The first that is a real language code, such as "sv" or "en-US". */
export const findLanguage = (values: (string | undefined)[]) =>
  values.map(toLanguage).find(language => language !== null) ?? null
