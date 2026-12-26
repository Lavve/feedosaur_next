'use client'

import { createContext, useContext } from 'react'
import type { PluginsProviderProps } from '@/types/components'
import type { ActivePlugin } from '@/types/plugins'

const PluginsContext = createContext<ActivePlugin[]>([])

export const useActivePlugins = () => useContext(PluginsContext)

const PluginsProvider = ({ plugins, children }: PluginsProviderProps) => (
  <PluginsContext value={plugins}>{children}</PluginsContext>
)

export default PluginsProvider
