import { useEffect } from 'react'
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom'
import EasterEgg from '@/components/shared/EasterEgg'
import Home from '@/pages/Home'
import CertificatePage from '@/pages/CertificatePage'

function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        target.scrollIntoView()
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])

  return null
}

export default function App() {
  return (
    <Router>
      <ScrollManager />
      <EasterEgg />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/certificate/:id" element={<CertificatePage />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </Router>
  )
}
