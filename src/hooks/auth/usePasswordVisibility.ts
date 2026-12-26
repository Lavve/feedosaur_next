import { useState } from 'react'

export const usePasswordVisibility = () => {
  const [isVisible, setIsVisible] = useState(false)
  const toggle = () => setIsVisible(visible => !visible)
  return { isVisible, toggle }
}
