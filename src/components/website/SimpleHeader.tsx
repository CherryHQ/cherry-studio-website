import { PaperNavigation } from '@/pages/home-agents/PaperNavigation'
import { useProductSettings } from '@/pages/home-agents/ProductLayout'

export default function SimpleHeader() {
  const { language, c, dark, toggle } = useProductSettings()

  return <PaperNavigation fixed mainId="site-content" language={language} c={c} dark={dark} toggle={toggle} />
}
