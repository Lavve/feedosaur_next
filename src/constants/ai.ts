import { MINUTE_MS } from '@/constants/time'
import type { Locale } from '@/i18n/locales'

/** The keys are saved in the database. */
export const AI_COMPANIES = {
  claude: {
    name: 'Anthropic (Claude)',
    url: 'https://api.anthropic.com/v1',
    keyPage: 'https://platform.claude.com/settings/keys',
    modelPage:
      'https://platform.claude.com/docs/en/about-claude/models/overview',
  },
  deepseek: {
    name: 'DeepSeek',
    url: 'https://api.deepseek.com/v1',
    keyPage: 'https://platform.deepseek.com/api_keys',
    modelPage: 'https://api-docs.deepseek.com/quick_start/pricing',
  },
  gemini: {
    name: 'Gemini (Google)',
    url: 'https://generativelanguage.googleapis.com/v1beta/openai',
    keyPage: 'https://aistudio.google.com/apikey',
    modelPage: 'https://aistudio.google.com/docs/pricing',
  },
  groq: {
    name: 'Groq',
    url: 'https://api.groq.com/openai/v1',
    keyPage: 'https://console.groq.com/keys',
    modelPage: 'https://console.groq.com/docs/models',
  },
  mistral: {
    name: 'Mistral',
    url: 'https://api.mistral.ai/v1',
    keyPage: 'https://console.mistral.ai/api-keys',
    modelPage: 'https://docs.mistral.ai/inference/pricing',
  },
  openai: {
    name: 'OpenAI (ChatGPT)',
    url: 'https://api.openai.com/v1',
    keyPage: 'https://platform.openai.com/api-keys',
    modelPage: 'https://developers.openai.com/api/docs/pricing',
  },
  openrouter: {
    name: 'OpenRouter',
    url: 'https://openrouter.ai/api/v1',
    keyPage: 'https://openrouter.ai/settings/keys',
    modelPage: 'https://openrouter.ai/models',
  },
  xai: {
    name: 'xAI (Grok)',
    url: 'https://api.grok.com/v1',
    keyPage: 'https://console.x.ai',
    modelPage: 'https://docs.grok.com/docs/models',
  },
} as const

/**
 * Small models that are enough for a summary. The services do not tell which
 * ones are, and a service without any is left out.
 */
export const AI_SMALL_MODELS: Partial<
  Record<keyof typeof AI_COMPANIES, RegExp>
> = {
  claude: /^claude-haiku-[\d-]+$/,
  deepseek: /^deepseek-flash$/,
  gemini: /^(models\/)?gemini-[\d.]+-flash-lite$/,
  groq: /^openai\/gpt-oss-20b$/,
  mistral: /^mistral-small-latest$/,
  openai: /^gpt-[\d.]+-(nano|luna)$/,
}

/** The user fills in the address. Saved in the database. */
export const AI_OWN_SERVICES = ['ollama', 'other'] as const

export const AI_URL_EXAMPLES = {
  ollama: 'http://ollama:11434',
  other: 'https://ai.example.com/v1',
} as const

export const CLAUDE_API_VERSION = '2026-10-21'

export const AI_URL_MAX_LENGTH = 500
export const AI_KEY_MAX_LENGTH = 500
export const AI_MODEL_MAX_LENGTH = 200

export const AI_ANSWER_MAX_BYTES = 2 * 1024 * 1024
export const AI_ERROR_MAX_LENGTH = 300
export const AI_MODELS_TIMEOUT_MS = 15_000

/** A model on a server at home may have to be loaded first. */
export const AI_TEST_TIMEOUT_MS = 90_000
/** Some models think before they answer, and that counts too. */
export const AI_TEST_MAX_TOKENS = 2000
export const AI_TEST_ANSWER_MAX_LENGTH = 200

/** Of the text it is made from, but never shorter than the minimum. */
export const AI_SUMMARY_SHARE = 0.3
export const AI_SUMMARY_MIN_LENGTH = 200
/** Where the same summary needs fewer characters than in English. */
export const AI_SUMMARY_LENGTH_RATIOS: Partial<Record<Locale, number>> = {
  ja: 0.5,
}

export const AI_SUMMARY_MAX_ARTICLES = 10
export const AI_SUMMARY_TEXT_MAX_LENGTH = 1500
export const AI_SUMMARY_MAX_TOKENS = 4000
export const AI_SUMMARY_TIMEOUT_MS = 2 * MINUTE_MS
/** Together they fit in a browser, see MESSAGE_MAX_BYTES. */
export const AI_SUMMARY_ASKED_LENGTH = 500
export const AI_SUMMARY_MAX_LENGTH = 800

export const AI_ARTICLE_TEXT_MIN_LENGTH = 500
export const AI_ARTICLE_TEXT_MAX_LENGTH = 20_000
export const AI_ARTICLE_SUMMARY_ASKED_LENGTH = 800
export const AI_ARTICLE_SUMMARY_MAX_LENGTH = 1500
