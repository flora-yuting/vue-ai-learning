<script setup lang="ts">
import { useChat } from '@ai-sdk/vue'
import { DefaultChatTransport } from 'ai'
import { computed, ref } from 'vue'

const { messages, status, error, sendMessage, regenerate, stop } = useChat({
  transport: new DefaultChatTransport({ api: '/api/chat' }),
})

const input = ref('')

const isLoading = computed(
  // submitted：已发送，正在等待响应；streaming：正在接收生成内容。
  () => status.value === 'submitted' || status.value === 'streaming',
)

function onSubmit() {
  // 空白内容去除后不能发送
  const text = input.value.trim()
  if (!text || isLoading.value) return
  sendMessage({ text })
  // 发起请求后清空输入框
  input.value = ''
}

// 等当前请求彻底中止、状态回到 ready，再允许下一条消息。
async function onStop() {
  await stop()
}

async function onRetry() {
  // 只在出错且有历史消息时发起重试，避免重复发送或发送空请求。
  if (status.value !== 'error' || messages.value.length === 0) return
  // SDK 会移除最后一条未完成的 assistant 作答，再生成一次。
  await regenerate()
}

function textOf(msg: { parts: Array<{ type: string; text?: string }> }) {
  if (!Array.isArray(msg.parts)) return ''
  return msg.parts
    .filter((p) => p.type === 'text')
    .map((p) => p.text ?? '')
    .join('')
}
</script>

<template>
  <div class="page">
    <header class="header">
      <h1>Nuxt × Kimi-K3.1-Pro</h1>
      <p class="sub">通过 jsbjtoken.com 中转 · 流式对话</p>
    </header>

    <main class="chat">
      <div v-if="messages.length === 0" class="empty">
        试着问点什么，比如「用一句话介绍 Nuxt 4」
      </div>

      <!-- 用户消息与 AI 消息在视觉上区分。 -->
      <div v-for="m in messages" :key="m.id" class="msg" :class="m.role">
        <div class="bubble">
          <span class="role">{{ m.role === 'user' ? '你' : 'Kimi' }}</span>
          <!-- 用户输入保留文本插值，模型输出才走 Markdown + 清理。 -->
          <MarkdownContent v-if="m.role === 'assistant'" :content="textOf(m)" />
          <span v-if="m.role === 'user'" class="text">{{ textOf(m) }}</span>
        </div>
      </div>

      <!-- 只展示通用提示，不向用户透传 error.message 供应商详情。 -->
      <div v-if="error" class="error" role="alert">
        <span>生成失败，请稍后重试。</span>
        <button
          v-if="status === 'error' && messages.length > 0"
          type="button"
          class="retry"
          @click="onRetry"
        >
          重试
        </button>
      </div>
    </main>

    <form class="composer" @submit.prevent="onSubmit">
      <input
        v-model="input"
        type="text"
        class="input"
        placeholder="输入消息后回车发送…"
        :disabled="isLoading"
        autofocus
      />
      <button v-if="isLoading" type="button" class="stop" @click="onStop">
        停止
      </button>
      <button v-else type="submit" class="send" :disabled="!input.trim()">
        发送
      </button>
    </form>
  </div>
</template>

<style>
* { box-sizing: border-box; }

html, body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC',
    'Microsoft YaHei', sans-serif;
  background: #f7f7f8;
  color: #1d1d1f;
}

.page {
  max-width: 720px;
  margin: 0 auto;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 24px 16px;
}

.header h1 { margin: 0; font-size: 20px; }
.header .sub { margin: 4px 0 16px; color: #6b6b70; font-size: 13px; }

.chat {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 80px;
}

.empty {
  text-align: center;
  color: #8e8e93;
  margin-top: 80px;
  font-size: 14px;
}

.msg { display: flex; }
.msg.user { justify-content: flex-end; }

.bubble {
  max-width: 80%;
  padding: 10px 14px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(0,0,0,0.06);
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.msg.user .bubble {
  background: #0b76ef;
  color: #fff;
}

.role {
  display: block;
  font-size: 11px;
  opacity: 0.6;
  margin-bottom: 4px;
}

.error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: #c0392b;
  background: #fdecea;
  padding: 10px 14px;
  border-radius: 8px;
  font-size: 13px;
}

.retry {
  flex-shrink: 0;
  padding: 6px 12px;
  border: 1px solid #c0392b;
  border-radius: 6px;
  color: #c0392b;
  background: #fff;
  cursor: pointer;
}

.composer {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 720px;
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  background: linear-gradient(to top, #f7f7f8 70%, transparent);
}

.input {
  flex: 1;
  padding: 12px 14px;
  border: 1px solid #d4d4d8;
  border-radius: 8px;
  font-size: 14px;
  background: #fff;
}

.input:focus {
  outline: none;
  border-color: #0b76ef;
}

.send,
.stop {
  padding: 0 18px;
  border: none;
  background: #0b76ef;
  color: #fff;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}

.stop {
  background: #d64b4b;
  flex-shrink: 0;
}

.send:disabled {
  background: #a3c7f7;
  cursor: not-allowed;
}
</style>
