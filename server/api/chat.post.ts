import {
  convertToModelMessages,
  streamText,
  type UIMessage,
} from 'ai'

export default defineEventHandler(async (event) => {
  // 读取请求体中的 messages
  const body = await readBody<{ messages: UIMessage[] }>(event)

  if (!body?.messages || !Array.isArray(body.messages)) {
    throw createError({
      statusCode: 400,
      statusMessage: '请求体需带 messages: UIMessage[]',
    })
  }
  // 使用 streamText 发起流式生成
  const result = streamText({
    model: getChatModel(),
    messages: await convertToModelMessages(body.messages), // 将 UI 消息转换为模型需要的消息格式
  })
  // 返回前端 useChat 能消费的 UI 消息流
  return result.toUIMessageStreamResponse()
})
