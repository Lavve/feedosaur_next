import {
  PLUGIN_CODE_MAX_BYTES,
  PLUGIN_MANIFEST_MAX_BYTES,
} from '@/constants/plugins'
import { toFeedError } from '@/lib/feeds/errors'
import { requestUrl } from '@/lib/feeds/request'
import { type PluginProblem, parseManifest } from '@/utils/pluginManifest'

export class PluginError extends Error {
  readonly problem: PluginProblem | 'notFound' | 'tooLarge' | 'unreachable'

  constructor(problem: PluginError['problem'], cause?: unknown) {
    super(problem, { cause })
    this.name = 'PluginError'
    this.problem = problem
  }
}

const PROBLEMS: Record<string, PluginError['problem'] | undefined> = {
  http_404: 'notFound',
  too_large: 'tooLarge',
}

/** HEAD is the main branch, whatever it is called. */
const fetchFile = async (
  repository: string,
  file: string,
  maxBytes: number
) => {
  try {
    const answer = await requestUrl(
      `https://raw.githubusercontent.com/${repository}/HEAD/${file}`,
      { maxBytes }
    )
    return answer?.body.toString('utf8') ?? ''
  } catch (cause) {
    throw new PluginError(
      PROBLEMS[toFeedError(cause).code] ?? 'unreachable',
      cause
    )
  }
}

/** Throws a PluginError. */
export const fetchManifest = async (repository: string) => {
  const manifest = parseManifest(
    await fetchFile(repository, 'plugin.json', PLUGIN_MANIFEST_MAX_BYTES)
  )
  if (typeof manifest === 'string') {
    throw new PluginError(manifest)
  }
  return manifest
}

/** Throws a PluginError. */
export const fetchPlugin = async (repository: string) => {
  const [manifest, code] = await Promise.all([
    fetchManifest(repository),
    fetchFile(repository, 'plugin.js', PLUGIN_CODE_MAX_BYTES),
  ])
  return { manifest, code }
}
