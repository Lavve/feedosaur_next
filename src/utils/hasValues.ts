export const hasValues = <T extends object>(object: T, values: Partial<T>) =>
  (Object.keys(values) as (keyof T)[]).every(
    name => object[name] === values[name]
  )
