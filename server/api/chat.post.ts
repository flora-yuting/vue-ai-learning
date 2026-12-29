import {
  convertToModelMessages,
  streamText,
  type UIMessage,
} from 'ai'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ messages: UIMessage[] }>(event)

  if (!body?.messages || !Array.isArray(body.messages)) {
    throw createError({
      statusCode: 400,
      statusMessage: '请求体需带 messages: UIMessage[]',
    })
  }

  const result = streamText({
    model: getChatModel(),
    messages: await convertToModelMessages(body.messages),
  })

  return result.toUIMessageStreamResponse()
})
