import Navbar from '@/components/shared/Navbar'
import Hero from '@/components/sections/Hero'
import { FeaturedOpenSource, OtherContributions } from '@/components/sections/OpenSource'
import Projects from '@/components/sections/Projects'
import Achievements from '@/components/sections/Achievements'
import Experience from '@/components/sections/Experience'
import Education from '@/components/sections/Education'
import Skills from '@/components/sections/Skills'
import GithubContributions from '@/components/sections/GithubContributions'
import Contact from '@/components/sections/Contact'
import Footer from '@/components/shared/Footer'

export default function Home() {
  return (
    <div className="min-h-screen bg-[var(--theme-background)] text-[var(--theme-text)]">
      <Navbar />
      <main id="main-content">
        <Hero />
        <FeaturedOpenSource />
        <Projects />
        <OtherContributions />
        <Achievements />
        <Experience />
        <Education />
        <Skills />
        <GithubContributions />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
