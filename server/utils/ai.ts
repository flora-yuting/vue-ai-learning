import { createOpenAICompatible } from '@ai-sdk/openai-compatible'

let cachedProvider: ReturnType<typeof createOpenAICompatible> | null = null

function getProvider() {
  if (cachedProvider) return cachedProvider

  const config = useRuntimeConfig()

  if (!config.jsbjApiKey || config.jsbjApiKey === 'sk-请替换为你的key') {
    throw createError({
      statusCode: 500,
      statusMessage:
        'NUXT_JSBJ_API_KEY 未配置。请在 .env 中填入真实 key,详见 .env.example',
    })
  }

  cachedProvider = createOpenAICompatible({
    name: 'jsbj',
    baseURL: config.jsbjBaseUrl,
    apiKey: config.jsbjApiKey,
  })

  return cachedProvider
}

/** 返回当前配置的聊天模型实例 */
export function getChatModel() {
  const config = useRuntimeConfig()
  return getProvider().chatModel(config.jsbjModel)
}
