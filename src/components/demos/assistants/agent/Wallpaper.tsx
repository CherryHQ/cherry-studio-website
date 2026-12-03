import foggyPines from '@/assets/images/wallpapers/foggy-pines.webp'

/**
 * The mock desktop's wallpaper: misty pines in the Dolomites by Vadim Sherbakov, CC0
 * (https://commons.wikimedia.org/wiki/File:Foggy_pine_(Unsplash).jpg). Dimmed a little on the dark theme.
 */
export function Wallpaper() {
  return (
    <>
      <img
        src={foggyPines}
        alt=""
        aria-hidden="true"
        loading="lazy"
        draggable={false}
        className="absolute inset-0 size-full object-cover"
      />
      <span aria-hidden="true" className="absolute inset-0 hidden bg-black/30 dark:block" />
    </>
  )
}
