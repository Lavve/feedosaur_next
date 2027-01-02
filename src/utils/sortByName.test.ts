import { expect, it } from 'vitest'
import { sortByName } from '@/utils/sortByName'

const sort = (names: string[], locale: string) =>
  sortByName(
    names.map(name => ({ name })),
    locale
  ).map(({ name }) => name)

it('follows the alphabet of the language', () => {
  const names = ['Ö', 'telefon 10', 'Android', 'Telefon 2', 'Zebra', 'å']
  expect(sort(names, 'sv')).toEqual([
    'Android',
    'Telefon 2',
    'telefon 10',
    'Zebra',
    'å',
    'Ö',
  ])
  expect(sort(['Zebra', 'Ö'], 'de')).toEqual(['Ö', 'Zebra'])
})
