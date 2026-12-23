/// <reference types="vite/client" />

declare module '*.webp?small&url' {
  const url: string
  export default url
}

interface ImportMetaEnv {
  readonly VITE_SITE_LOCALE?: string
  readonly VITE_PUBLIC_POSTHOG_KEY?: string
  readonly VITE_PUBLIC_POSTHOG_HOST?: string
  readonly VITE_SUBSCRIPTION_REMOTE_CONTROL_ENABLED?: string
  readonly VITE_PLUS_REMOTE_CONTROL_ENABLED?: string
  readonly VITE_FLASH_REMOTE_CONTROL_ENABLED?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

interface Window {
  env?: {
    POSTHOG_KEY?: string
    POSTHOG_HOST?: string
  }
  $: typeof import('jquery')
  marked: typeof import('marked')
  flatpickr: any
  echarts: any
}

declare const $: typeof import('jquery')
