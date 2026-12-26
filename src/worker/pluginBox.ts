import variant from '@jitl/quickjs-singlefile-cjs-release-sync'
import {
  newQuickJSWASMModuleFromVariant,
  newVariant,
  type QuickJSHandle,
  shouldInterruptAfterDeadline,
} from 'quickjs-emscripten-core'
import {
  PLUGIN_MEMORY_LIMIT_BYTES,
  PLUGIN_TEXT_MAX_LENGTH,
  PLUGIN_TIME_LIMIT_MS,
} from '@/constants/plugins'
import type { PluginArticle, PluginSettings } from '@/types/plugins'

const WASM_PAGE_BYTES = 64 * 1024
const FIRST_PAGES = 256
const MAX_STACK_BYTES = 256 * 1024

/**
 * A JavaScript engine of its own for one plugin. The code in it gets an
 * article and hands back a text, and cannot reach anything else: no network,
 * files, database or Node.js.
 */
export const openPluginBox = async (code: string) => {
  const quickJs = await newQuickJSWASMModuleFromVariant(
    newVariant(variant, {
      // runtime.setMemoryLimit() is not enough: a plugin got past it
      wasmMemory: new WebAssembly.Memory({
        initial: FIRST_PAGES,
        maximum: PLUGIN_MEMORY_LIMIT_BYTES / WASM_PAGE_BYTES,
      }),
    })
  )
  const context = quickJs.newContext()
  context.runtime.setMaxStackSize(MAX_STACK_BYTES)

  const startClock = () =>
    context.runtime.setInterruptHandler(
      shouldInterruptAfterDeadline(Date.now() + PLUGIN_TIME_LIMIT_MS)
    )
  const toHandle = (value: unknown): QuickJSHandle => {
    const json = context.newString(JSON.stringify(value))
    const parse = context
      .getProp(context.global, 'JSON')
      .consume(object => context.getProp(object, 'parse'))
    return parse.consume(parser =>
      json.consume(text =>
        context.unwrapResult(
          context.callFunction(parser, context.undefined, text)
        )
      )
    )
  }

  const toText = (handle: QuickJSHandle) => {
    const type = context.typeof(handle)
    if (type === 'undefined' || context.eq(handle, context.null)) {
      return null
    }
    if (type !== 'string') {
      throw new Error('articleMeta must return a text or null')
    }
    const text = context.getString(handle).replace(/\s+/g, ' ').trim()
    return text ? text.slice(0, PLUGIN_TEXT_MAX_LENGTH) : null
  }

  startClock()
  const exported = context.unwrapResult(
    context.evalCode(code, 'plugin.js', { type: 'module' })
  )
  const articleMeta = context.getProp(exported, 'articleMeta')
  if (context.typeof(articleMeta) !== 'function') {
    throw new Error('plugin.js must export a function named articleMeta')
  }

  /** Throws what the plugin throws. The box cannot be used after that. */
  return (article: PluginArticle, settings: PluginSettings) => {
    startClock()
    const input = [article, settings].map(toHandle)
    const result = context.unwrapResult(
      context.callFunction(articleMeta, context.undefined, ...input)
    )
    for (const handle of input) {
      handle.dispose()
    }
    return result.consume(toText)
  }
}

export type PluginBox = Awaited<ReturnType<typeof openPluginBox>>
