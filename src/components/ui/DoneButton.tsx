import { Button } from '@mui/material'
import { useState } from 'react'
import { useAppNavigation } from '@/hooks/useAppNavigation'
import type { DoneButtonProps } from '@/types/components'

/** Leaves a page where something was made. What it goes to is loaded again. */
const DoneButton = ({ href, children }: DoneButtonProps) => {
  const { goBack } = useAppNavigation()
  const [isLeaving, setIsLeaving] = useState(false)

  const leave = () => {
    setIsLeaving(true)
    goBack(href)
  }

  return (
    <Button variant='contained' loading={isLeaving} onClick={leave}>
      {children}
    </Button>
  )
}

export default DoneButton
