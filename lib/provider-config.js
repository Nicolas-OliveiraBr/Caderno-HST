// Configuração compartilhada do provedor. Este módulo não importa a base de normas,
// para que /api/status possa iniciar sem carregar o corpus de estudo.
export const env = process.env;

const requestedProvider = env.AI_PROVIDER || (
  env.GROQ_API_KEY ? 'groq' :
  env.GEMINI_API_KEY ? 'gemini' :
  env.OPENAI_API_KEY ? 'openai' :
  'local'
);

const supportedProviders = ['groq', 'gemini', 'openai', 'ollama', 'local'];
export const configurationError = supportedProviders.includes(requestedProvider)
  ? null
  : 'AI_PROVIDER deve ser groq, gemini, openai, ollama ou local.';

export const provider = configurationError ? 'local' : requestedProvider;

export const key = provider === 'groq' ? env.GROQ_API_KEY
  : provider === 'gemini' ? env.GEMINI_API_KEY
  : provider === 'openai' ? env.OPENAI_API_KEY
  : '';

export const enabled = provider === 'ollama' || Boolean(key);

export const model = provider === 'groq' ? (env.GROQ_MODEL || 'openai/gpt-oss-20b')
  : provider === 'ollama' ? (env.OLLAMA_MODEL || 'qwen3:4b')
  : provider === 'gemini' ? (env.GEMINI_MODEL || 'gemini-3.1-flash-lite')
  : (env.OPENAI_MODEL || 'gpt-6-astra');

export function getProviderInfo() {
  return { ai: enabled, provider: enabled ? provider : 'local' };
}
