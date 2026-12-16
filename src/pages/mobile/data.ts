import type en from '@/i18n/lang/en.json'

type Copy = typeof en.mobile_showcase
const connected = { github: 'hero-app-git-hub', amap: 'hero-app', lark: 'hero-app1' } as const
const extra = { dingtalk: 'hero-app2', notion: 'hero-app-notion' } as const
const tools = ['search', 'image', 'calendar', 'reminders', 'health', 'location'] as const
const images = { original: 'art-bg', evening: 'art-1', snow: 'art-2' } as const
const keys = <T extends object>(record: T) => Object.keys(record) as (keyof T)[]
const png = (name: string) => `/images/mobile/${name}.png`

export function getMobileData(copy: Copy, zh: boolean) {
  const service = <K extends keyof Copy['services']>(id: K, icon: string) => ({
    id,
    icon: png(icon),
    ...copy.services[id]
  })
  const apps = keys(connected).map((id) => service(id, connected[id]))
  const services = [...apps, ...keys(extra).map((id) => service(id, extra[id]))]
  const templates = keys(copy.templateNames).map((id) => ({
    id,
    src: png(`templates-${id}-webp`),
    title: copy.templateNames[id]
  }))
  const scene = (id: keyof typeof images) => ({ src: png(images[id]), title: copy.painting.versions[id] })
  const branches = [scene('evening'), scene('snow')]
  const models = {
    chat: [
      { id: 'deepseek', name: 'DeepSeek V4 Flash', vision: false },
      zh
        ? { id: 'qwen', name: 'Qwen3.8 Flash', vision: true }
        : { id: 'google', name: 'Gemini 3.5 Flash', vision: true }
    ],
    image: [
      zh ? { id: 'qwen', name: 'Qwen Image 3.0', vision: true } : { id: 'openai', name: 'GPT-Image-2', vision: true }
    ]
  }
  const groups = keys(models).map((id) => ({ id, title: copy.modelList.groups[id], models: models[id] }))
  const capabilities = tools.map((id) => ({
    id,
    label: copy.permissions.tools[id],
    permission: id !== 'search' && id !== 'image'
  }))
  return {
    copy,
    apps,
    templates,
    chat: { tabs: copy.tabs, assistant: copy.assistant, ...copy.chat },
    drawing: {
      copy: copy.drawing,
      tabs: copy.tabs,
      templates,
      boards: [
        {
          title: copy.painting.title,
          meta: copy.drawing.journalMeta,
          covers: [png(images.original), ...branches.map((branch) => branch.src)]
        },
        { title: copy.drawing.poster, meta: copy.drawing.posterMeta, covers: [png('templates-dream-stuff-coral-webp')] }
      ]
    },
    plugins: {
      tabs: copy.tabs,
      title: copy.plugins,
      connect: copy.connect,
      services,
      ...copy.extensions,
      search: copy.permissions.tools.search
    },
    models: { copy: copy.modelList, groups },
    agent: { copy: copy.permissions, capabilities },
    board: { copy: copy.painting, original: scene('original'), branches },
    share: { copy: copy.share, assistant: copy.assistant }
  }
}
