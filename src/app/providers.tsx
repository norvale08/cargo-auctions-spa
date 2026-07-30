import { useEffect } from 'react'
import { worker } from '@shared/api/msw/browser'

if (import.meta.env.DEV) {
  worker.start()
}
