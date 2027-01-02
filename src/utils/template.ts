import type { Template } from '@/types/notifications'

const VARIABLE = /%([a-z]+)%/gi

export const fillTemplate = (
  template: string,
  values: Record<string, string>
) =>
  template.replace(
    VARIABLE,
    (variable, name: string) => values[name.toLowerCase()] ?? variable
  )

export const findUnknownVariable = (
  template: string,
  names: readonly string[]
) =>
  [...template.matchAll(VARIABLE)].find(
    ([, name]) => !names.includes(name.toLowerCase())
  )?.[0] ?? null

export const usesVariable = ({ title, body }: Template, variable: string) =>
  [...`${title}\n${body}`.matchAll(VARIABLE)].some(
    ([, name]) => name.toLowerCase() === variable
  )

export const isSameTemplate = (a: Template, b: Template) =>
  a.title === b.title && a.body === b.body
