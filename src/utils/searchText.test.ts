import { expect, it } from 'vitest'
import { htmlToSearchText, toSearchMatch } from '@/utils/searchText'

it('keeps words together, but not paragraphs', () => {
  expect(htmlToSearchText('<p>Di<em>no</em>saur</p><p>egg<br>nest</p>')).toBe(
    ' Dinosaur egg nest '
  )
})

it('leaves out addresses, and reads letters the way they are shown', () => {
  expect(
    htmlToSearchText(
      '<a href="https://example.com/hidden">R&auml;v</a>&nbsp;&amp; di&shy;no a\u030A'
    )
  ).toBe(' Räv dino å ')
})

it('has nothing to ask for when there are no words', () => {
  expect(toSearchMatch(' "" - * ')).toBeNull()
})
