import type en from '@/i18n/lang/en.json'

export type Copy = typeof en.agents_home

const paperAssets = import.meta.glob<string>('/src/assets/images/home-agents/paper/*', {
  eager: true,
  query: '?url',
  import: 'default'
})

export function paperArt(name: string) {
  return paperAssets[`/src/assets/images/home-agents/paper/${name}`]
}
