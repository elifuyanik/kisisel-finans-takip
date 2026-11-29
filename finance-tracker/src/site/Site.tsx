import { useTheme } from '../hooks/useTheme.ts'
import { Demo } from './Demo.tsx'
import { Features } from './Features.tsx'
import { Hero } from './Hero.tsx'
import { Closing, Faq, Footer, Privacy, Steps } from './Sections.tsx'
import { SiteHeader } from './SiteHeader.tsx'

export default function Site() {
  const { preference, setPreference } = useTheme()
  return (
    <>
      <a href="#icerik" className="btn btn-primary sr-only focus:not-sr-only focus:fixed! focus:top-3 focus:left-3 focus:z-50">
        İçeriğe geç
      </a>
      <SiteHeader theme={preference} onThemeChange={setPreference} />
      <main id="icerik" tabIndex={-1}>
        <Hero />
        <Features theme={preference} onThemeChange={setPreference} />
        <Demo />
        <Steps />
        <Privacy />
        <Faq />
        <Closing />
      </main>
      <Footer />
    </>
  )
}
