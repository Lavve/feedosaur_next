const MAX_WIDTH = 1200

/** Wix makes any size of a picture: …/v1/fill/w_2924,h_1996,al_c,q_90/… */
const WIX_SIZE =
  /^(https:\/\/static\.wixstatic\.com\/media\/[^/]+\/v1\/\w+\/)w_(\d+),h_(\d+)/

const limitSize = (address: string) =>
  address.replace(WIX_SIZE, (_all, start: string, width, height) => {
    const scale = Math.min(1, MAX_WIDTH / Number(width))
    return `${start}w_${Math.round(width * scale)},h_${Math.round(height * scale)}`
  })

/**
 * Some sites start with a small, blurred picture and let a script replace it.
 * The real one is where Pinterest looks for it.
 */
export const improveImages = (document: ParentNode) => {
  for (const image of document.querySelectorAll('img[data-pin-media]')) {
    const address = image.getAttribute('data-pin-media')
    if (address && /^https?:\/\//.test(address)) {
      image.setAttribute('src', limitSize(address))
      image.removeAttribute('srcset')
    }
  }
}
