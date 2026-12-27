import { expect, it } from 'vitest'
import { createExcerpt } from '@/utils/createExcerpt'

it('leaves out captions and a tag that was cut off', () => {
  expect(
    createExcerpt(
      '<figure><img src="egg.jpg"><figcaption>Photo: Rex</figcaption></figure><p>Di<em>no</em> &amp; egg</p><p>Nest <a href="https://exam'
    )
  ).toBe('Dino & egg Nest')
})

it('is empty for an article with only an image', () => {
  expect(createExcerpt('<p><img src="egg.jpg"></p>')).toBeNull()
})
