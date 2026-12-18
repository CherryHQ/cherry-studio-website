export function productTheme(dark: boolean) {
  const base =
    'group/site bg-[var(--paper)] text-[var(--ink)] [font-family:Poppins,var(--site-font-zh),system-ui,sans-serif] motion-safe:transition-colors'
  const palette = dark
    ? '[color-scheme:dark] [--accent-ink:#ff7880] [--paper:#0b0c0e] [--ink:#f6f7f8] [--sub:#b4b7c0] [--tint:#1c1e23] [--edge:#303239] [--panel:#16181c] [--surface:#1c1e23] [--blue:#acc6ff] [--blue-tint:#202e4b]'
    : '[color-scheme:light] [--accent-ink:#c83040] [--paper:#fff] [--ink:#15161a] [--sub:#51545b] [--tint:#f5f6f8] [--edge:#e8e9ec] [--panel:#f8f9fb] [--surface:#fff] [--blue:#2d57b3] [--blue-tint:#ebf2ff]'
  return `${base} ${palette}`
}
