const icons = import.meta.glob<string>('/src/assets/images/brand/providers/{light,dark}/*.svg', {
  eager: true,
  query: '?url',
  import: 'default'
})

/** Only monochrome provider marks have a dedicated dark variant. */
export function providerIcon(id: string) {
  const light = icons[`/src/assets/images/brand/providers/light/${id}.svg`]
  const dark = icons[`/src/assets/images/brand/providers/dark/${id}.svg`]
  return { light, dark: dark ?? light }
}
