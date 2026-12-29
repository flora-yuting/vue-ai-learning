// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  runtimeConfig: {
    // 私有,仅服务端可用。运行时由 .env 中的 NUXT_JSBJ_* 覆盖
    jsbjApiKey: '',
    jsbjBaseUrl: 'https://www.jsbjtoken.com/v1',
    jsbjModel: 'Kimi-K3.1-Pro',
  },
})
