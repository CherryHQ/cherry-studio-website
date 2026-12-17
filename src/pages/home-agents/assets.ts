import type en from '@/i18n/lang/en.json'

export type Copy = typeof en.agents_home

const images = import.meta.glob<string>('/src/assets/images/home-agents/*', {
  eager: true,
  query: '?url',
  import: 'default'
})

export function art(name: string) {
  return images[`/src/assets/images/home-agents/${name}`]
}

const paperAssets = import.meta.glob<string>(
  ['/src/assets/images/home-agents/paper/*', '!/src/assets/images/home-agents/paper/workspace*'],
  {
    eager: true,
    query: '?url',
    import: 'default'
  }
)

export function paperArt(name: string) {
  return paperAssets[`/src/assets/images/home-agents/paper/${name}`]
}
