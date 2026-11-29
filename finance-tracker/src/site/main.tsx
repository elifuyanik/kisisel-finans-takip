import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/inter'
import { MotionConfig } from 'motion/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import './site.css'
import Site from './Site.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <Site />
    </MotionConfig>
  </StrictMode>,
)
