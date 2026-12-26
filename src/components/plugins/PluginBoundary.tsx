import { Component } from 'react'
import type { PluginBoundaryProps } from '@/types/components'

/**
 * Leaves out a plugin that fails, so that the rest of the page still works.
 * React has no hook for this, so it has to be a class.
 */
class PluginBoundary extends Component<
  PluginBoundaryProps,
  { hasFailed: boolean }
> {
  state = { hasFailed: false }

  static getDerivedStateFromError = () => ({ hasFailed: true })

  componentDidCatch(error: unknown) {
    console.error(`Plugin ${this.props.id} failed`, error)
  }

  render() {
    return this.state.hasFailed ? null : this.props.children
  }
}

export default PluginBoundary
