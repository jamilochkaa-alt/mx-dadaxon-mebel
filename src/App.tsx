import { useCallback, useEffect, useState } from 'react'
import Boglanish from './components/Boglanish'
import Header from './components/Header'
import Hero from './components/Hero'
import Ishlar from './components/Ishlar'
import Jarayon from './components/Jarayon'
import Katalog from './components/Katalog'
import Material from './components/Material'
import Muhr from './components/Muhr'
import OldinKeyin from './components/OldinKeyin'
import RangTanlash from './components/RangTanlash'
import OldinKeyinB from './components/OldinKeyinB'
import Yigish from './components/Yigish'
import Zakaz from './components/Zakaz'
import { useOchilish } from './ochilish'
import { boshlangichTil, matnlar, TilContext } from './i18n'
import type { Toifa } from './data/site'

export default function App() {
  const [til, setTil] = useState(boshlangichTil)
  const [toifa, setToifa] = useState<'Barchasi' | Toifa>('Barchasi')
  const t = matnlar[til]
  useOchilish()

  // Shkafdan xona tanlansa, katalog o'sha bo'limda ochiladi
  const tanla = useCallback((x: Toifa) => {
    setToifa(x)
    document.getElementById('katalog')?.scrollIntoView()
  }, [])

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
      {import.meta.env.MODE === 'namuna' && <RangTanlash />}
      <Header />
      <main>
        <Hero tanla={tanla} />
        <Yigish />
        <OldinKeyin />
        {import.meta.env.DEV && <OldinKeyinB />}
        <Katalog tanlangan={toifa} setTanlangan={setToifa} />
        <Ishlar />
        <Zakaz />
        <Material />
        <Jarayon />
        <Boglanish />
      </main>
      <footer className="bg-toq pb-36 pt-10 text-center text-sm text-krem/60">
        © 2007–{new Date().getFullYear()} MX DADAXON MEBEL · {t.tajriba}
      </footer>
      <Muhr />
    </TilContext>
  )
}
