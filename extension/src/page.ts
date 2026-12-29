import { getText, type TextKey } from './getText'

export const find = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T

export const fillTexts = () => {
  document.documentElement.lang = chrome.i18n.getUILanguage()
  for (const element of document.querySelectorAll<HTMLElement>('[data-text]')) {
    element.textContent = getText(element.dataset.text as TextKey)
  }
}
