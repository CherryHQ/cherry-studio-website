import '../event.css'

import ReactDOM from 'react-dom/client'

import { initPosthog } from '@/utils/analytics'
import JoinPage from '.'

initPosthog()

ReactDOM.createRoot(document.getElementById('root')!).render(<JoinPage />)
