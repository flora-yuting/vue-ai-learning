import { createOpenAICompatible } from '@ai-sdk/openai-compatible'

let cachedProvider: ReturnType<typeof createOpenAICompatible> | null = null

function getProvider() {
  if (cachedProvider) return cachedProvider

  const config = useRuntimeConfig()
  // 检查服务端模型密钥是否存在
  if (!config.jsbjApiKey || config.jsbjApiKey === 'sk-请替换为你的key') {
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error',
      // 仅供服务端日志和开发者排查；不进入通用错误提示。
      message: 'NUXT_JSBJ_API_KEY 未配置，请在 .env 中填写密钥。',
    })
  }
  // 用所选 Provider 创建模型引用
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
