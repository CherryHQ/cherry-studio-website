import '../event.css'

import ReactDOM from 'react-dom/client'

import { initPosthog } from '@/utils/analytics'
import hanUrl from '../assets/cs01-han-900.woff2?url'
import NfcPage from '.'

initPosthog()

// The page starts in the phone's own font and switches once the heavy face is there.
void new FontFace('CS01 Han', `url(${hanUrl})`, { weight: '900' })
  .load()
  .then((face) => document.fonts.add(face))
  .catch(() => undefined)

ReactDOM.createRoot(document.getElementById('root')!).render(<NfcPage />)
