import { useState } from 'react'
import { NTFY_SERVER } from '@/constants/notifications'
import type { TargetFieldsProps } from '@/types/components'

const NO_LOGIN = { username: '', password: '' }

export const useNtfyServer = ({ fields, onChange }: TargetFieldsProps) => {
  const [hasLogin, setHasLogin] = useState(
    fields.username !== '' || fields.password !== ''
  )
  const [hasOwnServer, setHasOwnServer] = useState(
    hasLogin || fields.server !== NTFY_SERVER
  )

  const setLogin = (isOn: boolean) => {
    setHasLogin(isOn)
    onChange(NO_LOGIN)
  }

  const setOwnServer = (isOn: boolean) => {
    setHasOwnServer(isOn)
    setHasLogin(false)
    onChange({ ...NO_LOGIN, server: isOn ? '' : NTFY_SERVER })
  }

  return { hasOwnServer, hasLogin, setOwnServer, setLogin }
}
