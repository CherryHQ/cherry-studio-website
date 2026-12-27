import '../event.css'

import ReactDOM from 'react-dom/client'

import { initPosthog } from '@/utils/analytics'
import MePage from '.'

initPosthog()

ReactDOM.createRoot(document.getElementById('root')!).render(<MePage />)
