import type en from '@/i18n/lang/en.json'

type Copy = typeof en.mobile_showcase
const connected = { github: 'hero-app-git-hub', amap: 'hero-app', lark: 'hero-app1' } as const
const extra = { dingtalk: 'hero-app2', notion: 'hero-app-notion' } as const
const images = { original: 'art-bg', evening: 'art-1', snow: 'art-2' } as const
const keys = <T extends object>(record: T) => Object.keys(record) as (keyof T)[]
const mobileImage = (name: string) => `/images/mobile/${name}.webp`

export function getMobileData(copy: Copy, zh: boolean) {
  const service = <K extends keyof Copy['services']>(id: K, icon: string) => ({
    id,
    icon: mobileImage(icon),
    ...copy.services[id]
  })
  const apps = keys(connected).map((id) => service(id, connected[id]))
  const services = [...apps, ...keys(extra).map((id) => service(id, extra[id]))]
  const templates = keys(copy.templateNames).map((id) => ({
    id,
    src: `/images/templates/${id}.webp`,
    title: copy.templateNames[id]
  }))
  const scene = (id: keyof typeof images) => ({ src: mobileImage(images[id]), title: copy.painting.versions[id] })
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
  const tabs = { ...copy.tabs, drawings: copy.drawing.title, plugins: copy.plugins }
  return {
    copy,
    apps,
    templates,
    chat: { tabs, assistant: copy.assistant, ...copy.chat },
    drawing: {
      copy: copy.drawing,
      tabs,
      templates,
      boards: [
        {
          title: copy.painting.title,
          meta: copy.drawing.journalMeta,
          covers: [mobileImage(images.original), ...branches.map((branch) => branch.src)]
        },
        {
          title: copy.drawing.poster,
          meta: copy.drawing.posterMeta,
          covers: ['/images/templates/dream-stuff-coral.webp']
        }
      ]
    },
    plugins: {
      tabs,
      title: copy.plugins,
      connect: copy.connect,
      services,
      searchProvider: zh ? 'Bocha' : 'Tavily',
      ...copy.extensions
    },
    models: { copy: copy.modelList, groups },
    agent: { copy: copy.editor, assistant: copy.assistant, model: models.chat[0] },
    board: { copy: copy.painting, original: scene('original'), branches },
    share: { copy: copy.share, assistant: copy.assistant }
  }
}
