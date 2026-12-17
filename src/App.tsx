import { Footer, Navigation } from '@/components/layout'
import { About, Contact, Hero, Photography, Videography } from '@/components/sections'

export default function App() {
  return (
    <>
      <Navigation />
      <main id="main">
        <Hero />
        <Photography />
        <Videography />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
