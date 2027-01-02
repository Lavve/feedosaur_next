import { MINUTE_MS } from '@/constants/time'

/** The keys are saved in the database. */
export const AI_COMPANIES = {
  claude: {
    name: 'Anthropic (Claude)',
    url: 'https://api.anthropic.com/v1',
    keyPage: 'https://platform.claude.com/settings/keys',
  },
  deepseek: {
    name: 'DeepSeek',
    url: 'https://api.deepseek.com/v1',
    keyPage: 'https://platform.deepseek.com/api_keys',
  },
  gemini: {
    name: 'Gemini (Google)',
    url: 'https://generativelanguage.googleapis.com/v1beta/openai',
    keyPage: 'https://aistudio.google.com/apikey',
  },
  groq: {
    name: 'Groq',
    url: 'https://api.groq.com/openai/v1',
    keyPage: 'https://console.groq.com/keys',
  },
  mistral: {
    name: 'Mistral',
    url: 'https://api.mistral.ai/v1',
    keyPage: 'https://console.mistral.ai/api-keys',
  },
  openai: {
    name: 'OpenAI (ChatGPT)',
    url: 'https://api.openai.com/v1',
    keyPage: 'https://platform.openai.com/api-keys',
  },
  openrouter: {
    name: 'OpenRouter',
    url: 'https://openrouter.ai/api/v1',
    keyPage: 'https://openrouter.ai/settings/keys',
  },
  xai: {
    name: 'xAI (Grok)',
    url: 'https://api.grok.com/v1',
    keyPage: 'https://console.x.ai',
  },
} as const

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

export const AI_SUMMARY_MAX_ARTICLES = 10
export const AI_SUMMARY_TEXT_MAX_LENGTH = 1500
export const AI_SUMMARY_MAX_TOKENS = 4000
export const AI_SUMMARY_TIMEOUT_MS = 2 * MINUTE_MS
/** Together they fit in a browser, see MESSAGE_MAX_BYTES. */
export const AI_SUMMARY_ASKED_LENGTH = 500
export const AI_SUMMARY_MAX_LENGTH = 800

export const AI_ARTICLE_TEXT_MIN_LENGTH = 500
export const AI_ARTICLE_TEXT_MAX_LENGTH = 20_000
export const AI_ARTICLE_SUMMARY_MAX_LENGTH = 1500
