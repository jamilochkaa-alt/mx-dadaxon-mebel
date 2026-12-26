import { useEffect, useState } from 'react'
import Boglanish from './components/Boglanish'
import Header from './components/Header'
import Hero from './components/Hero'
import Ishlar from './components/Ishlar'
import Jarayon from './components/Jarayon'
import Katalog from './components/Katalog'
import Material from './components/Material'
import Muhr from './components/Muhr'
import Zakaz from './components/Zakaz'
import { useOchilish } from './ochilish'
import { boshlangichTil, matnlar, TilContext } from './i18n'

export default function App() {
  const [til, setTil] = useState(boshlangichTil)
  const t = matnlar[til]
  useOchilish()

  useEffect(() => {
    document.documentElement.lang = til
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta)
    try {
      localStorage.setItem('til', til)
    } catch {
      // saqlab bo'lmasa ham sayt ishlayveradi
    }
  }, [til, t])

  return (
    <TilContext value={{ til, setTil }}>
      <Header />
      <main>
        <Hero />
        <Katalog />
        <Ishlar />
        <Zakaz />
        <Material />
        <Jarayon />
        <Boglanish />
      </main>
      <footer className="bg-toq pb-36 pt-10 text-center text-sm text-krem/60">
        © {new Date().getFullYear()} MX DADAXON MEBEL
      </footer>
      <Muhr />
    </TilContext>
  )
}
