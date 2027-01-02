/** In the order of the language: å, ä and ö are last in Swedish. */
export const sortByName = <T extends { name: string }>(
  items: T[],
  locale: string
) => {
  const { compare } = new Intl.Collator(locale, { numeric: true })
  return items.toSorted((a, b) => compare(a.name, b.name))
}
