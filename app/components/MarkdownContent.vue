<script setup lang="ts">
import { computed } from 'vue'
import { marked } from 'marked'
import createDOMPurify from 'dompurify'

const props = defineProps<{ content: string }>()

const html = computed(() => {
  // marked 只负责 Markdown 解析，不清洗不可信 HTML。
  const parsed = marked.parse(props.content, {
    gfm: true,
    breaks: false,
  }) as string

  return createDOMPurify(window).sanitize(parsed, {
    // ALLOWED_TAGS 与 USE_PROFILES 不可同时使用，后者会覆盖白名单。
    // 默认命名空间保持 HTML，禁止 SVG/MathML。
    // 第一周仅支持段落、列表、粗体、强调、行内代码与代码块。
    ALLOWED_TAGS: ['p', 'ul', 'ol', 'li', 'strong', 'em', 'code', 'pre'],
    // 拒绝所有属性：on* 事件、style、href/src 等均不会保留。
    ALLOWED_ATTR: [],
    // 不保留原始 HTML 标签中的脚本、外部资源或嵌入内容。
    FORBID_CONTENTS: [
      'script', 'style', 'textarea', 'title', 'iframe', 'object', 'noscript',
      'svg', 'math', 'template', 'form', 'input',
    ],
  })
})
</script>

<template>
  <!-- 用户消息继续使用 {{ }} 文本插值；仅模型消息使用清理后的 HTML。 -->
  <div class="markdown" v-html="html" />
</template>

<style>
.markdown {
  white-space: normal;
  word-break: break-word;
}

.markdown > :first-child { margin-top: 0; }
.markdown > :last-child { margin-bottom: 0; }

.markdown p {
  margin: 0 0 0.75em;
}

.markdown ul,
.markdown ol {
  margin: 0.5em 0;
  padding-left: 1.75em;
}

.markdown li {
  margin: 0.25em 0;
}

.markdown code {
  padding: 0.15em 0.35em;
  border-radius: 4px;
  background: #f0f1f3;
  color: #b42318;
  font-family: Consolas, Monaco, monospace;
  font-size: 0.9em;
}

.markdown pre {
  padding: 12px;
  border-radius: 8px;
  background: #24292f;
  color: #f6f8fa;
  overflow-x: auto;
  white-space: pre;
  font-size: 13px;
  line-height: 1.6;
}

.markdown pre code {
  padding: 0;
  background: transparent;
  color: inherit;
  font-size: inherit;
}
</style>
