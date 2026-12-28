import Navbar from '@/components/shared/Navbar'
import Hero from '@/components/sections/Hero'
import OpenSource from '@/components/sections/OpenSource'
import Projects from '@/components/sections/Projects'
import Achievements from '@/components/sections/Achievements'
import BackgroundTabs from '@/components/sections/BackgroundTabs'
import GithubContributions from '@/components/sections/GithubContributions'
import Contact from '@/components/sections/Contact'
import Footer from '@/components/shared/Footer'

export default function Home() {
  return (
    <div className="min-h-screen bg-[var(--page)] text-[var(--ink)]">
      <Navbar />
      <main id="main-content">
        <Hero />
        <OpenSource />
        <Projects />
        <Achievements />
        <BackgroundTabs />
        <GithubContributions />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
