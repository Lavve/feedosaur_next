/**
 * Muted, but far enough apart to tell from each other. Red is left out, since
 * it means that something is wrong.
 */
export const CATEGORY_COLORS = {
  green: { dark: '#8FB573', light: '#4B7030' },
  teal: { dark: '#6DB5A5', light: '#1F7263' },
  blue: { dark: '#7FA9D6', light: '#2F659A' },
  purple: { dark: '#A99AD6', light: '#6754A3' },
  pink: { dark: '#CF94B8', light: '#93487A' },
  orange: { dark: '#D29B6C', light: '#8F5420' },
  yellow: { dark: '#C2AC62', light: '#72600F' },
} as const

export const CATEGORY_NAME_MAX_LENGTH = 100
