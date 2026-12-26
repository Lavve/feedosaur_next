import { type ChangeEvent, type KeyboardEvent, useState } from 'react'
import type { NumberSettingProps } from '@/types/components'
import { isAllowedNumber } from '@/utils/pluginState'

export const useNumberField = ({
  min,
  max,
  value,
  onSave,
}: Omit<NumberSettingProps, 'label'>) => {
  const [text, setText] = useState(String(value))
  const number = /^\d+$/.test(text.trim()) ? Number(text) : null
  const isAllowed = isAllowedNumber(number, { min, max })

  const save = () => {
    if (isAllowed && number !== value) {
      onSave(number)
    }
  }

  return {
    text,
    hasError: !isAllowed,
    save,
    handleChange: ({ target }: ChangeEvent<HTMLInputElement>) =>
      setText(target.value),
    handleKeyDown: ({ key }: KeyboardEvent) => {
      if (key === 'Enter') {
        save()
      }
    },
  }
}
