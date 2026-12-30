import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  streamText,
  type UIMessage,
} from 'ai'

// 本地联调时可临时改为 true，模拟流式生成失败，无需调用供应商。
const SIMULATE_STREAM_ERROR = false

const GENERIC_ERROR = '生成失败，请稍后重试。'

export default defineEventHandler(async (event) => {
  try {
    // 读取请求体中的 messages
    const body = await readBody<{ messages: UIMessage[] }>(event)

    if (!body?.messages || !Array.isArray(body.messages)) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid request',
      })
    }

    if (SIMULATE_STREAM_ERROR) {
      // 流已开始后模拟失败，验证浏览器不会收到供应商敏感详情。
      return createUIMessageStreamResponse({
        stream: createUIMessageStream({
          execute() {
            throw new Error('Upstream secret-detail: sk-local-test')
          },
          onError(error) {
            console.error('[chat] stream error:', error)
            return GENERIC_ERROR
          },
        }),
      })
    }

    // 使用 streamText 发起流式生成
    const result = streamText({
      model: getChatModel(),
      messages: await convertToModelMessages(body.messages),
      onError({ error }) {
        // 供应商原始错误只记录到服务端日志。
        console.error('[chat] provider stream error:', error)
      },
    })

    // HTTP 已返回后仍可能在流中失败，因此需要显式脱敏错误内容。
    return result.toUIMessageStreamResponse({
      onError(error) {
        console.error('[chat] stream error:', error)
        return GENERIC_ERROR
      },
    })
  } catch (error) {
    // 同步失败时详细错误留在本地服务端日志，不传给浏览器。
    console.error('[chat] request error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: GENERIC_ERROR,
      message: GENERIC_ERROR,
    })
  }
})
