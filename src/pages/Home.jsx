import Navbar from '@/components/shared/Navbar'
import About from '@/components/sections/About'
import GithubContributions from '@/components/sections/GithubContributions'
import Projects from '@/components/sections/Projects'
import Hero from '@/components/sections/Hero'
import Achievements from '@/components/sections/Achievements'
import Education from '@/components/sections/Education'
import Experience from '@/components/sections/Experience'
import Contact from '@/components/sections/Contact'
import Footer from '@/components/shared/Footer'

export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--theme-background)] text-[var(--theme-text)]">
      <Navbar />
      <About />
      <Hero />
      <GithubContributions />
      <Achievements />
      <Projects />
      <Education />
      <Experience />
      <Contact />
      <Footer />
    </main>
  )
}
