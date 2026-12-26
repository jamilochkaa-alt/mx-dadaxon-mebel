import { useEffect, useRef, useState } from 'react'
import { tillar, useTil } from '../i18n'
import { kupedekOt } from '../kupe'
import Logo3D from './Logo3D'
import TemaTugma from './TemaTugma'

const bolimlar = ['yigish', 'katalog', 'material', 'jarayon', 'boglanish'] as const

export default function Header() {
  const { til, setTil, t } = useTil()
  const [faol, setFaol] = useState(-1)
  const menyu = useRef<HTMLElement>(null)

  // Qaysi bo'limda turganini topadi
  useEffect(() => {
    let kadr = 0
    const qara = () => {
      kadr = 0
      const chiziq = innerHeight * 0.45
      setFaol(bolimlar.filter((b) => (document.getElementById(b)?.getBoundingClientRect().top ?? Infinity) < chiziq).length - 1)
    }
    const surildi = () => {
      kadr ||= requestAnimationFrame(qara)
    }
    qara()
    addEventListener('scroll', surildi, { passive: true })
    return () => {
      cancelAnimationFrame(kadr)
      removeEventListener('scroll', surildi)
    }
  }, [])

  // Telefonda menyu ochilgan bo'lim tugmasiga siljiydi
  useEffect(() => {
    const m = menyu.current!
    const h = m.querySelectorAll('a')[faol]
    m.scrollTo({ left: h ? h.offsetLeft - (m.clientWidth - h.offsetWidth) / 2 : 0, behavior: 'smooth' })
  }, [faol, til])

  return (
    <header className="tepa sticky top-0 z-10 border-b border-oltin/30 bg-toq text-krem">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-5 max-[359px]:gap-x-1 py-2 md:py-2.5 xl:gap-x-6">
        <a href="#" aria-label={`MX Dadaxon Mebel, ${t.tajriba}`} className="flex items-center gap-2 max-[359px]:gap-1">
          <Logo3D className="size-14 max-[359px]:size-11 md:size-17" />
          <span className="flex flex-col leading-none">
            <span className="font-display text-xl font-semibold whitespace-nowrap max-[359px]:text-lg md:text-2xl">MX Dadaxon</span>
            <span className="mt-1 text-[0.6rem] font-bold tracking-[0.5em] text-oltin">MEBEL</span>
            <span className="mt-1.5 text-xs font-semibold whitespace-nowrap">{t.tajriba}</span>
          </span>
        </a>
        <div className="ml-auto flex items-center gap-2 max-[359px]:gap-1.5 lg:order-last lg:ml-0">
          <TemaTugma />
          <div role="group" aria-label={t.tilTanlash} data-til={til} className="kupe-til">
            {tillar.map((x) => (
              <button
                key={x}
                type="button"
                lang={x}
                aria-pressed={x === til}
                onClick={() => x !== til && kupedekOt(() => setTil(x), x === 'ru' ? 'chap' : 'ong')}
              >
                {x}
              </button>
            ))}
            <span className="kupe-til-eshik" aria-hidden="true" />
            <span className="kupe-til-eshik" aria-hidden="true" />
          </div>
        </div>
        <nav ref={menyu} className="menyu relative -mx-5 flex w-[calc(100%+2.5rem)] gap-1.5 overflow-x-auto px-5 text-sm font-semibold whitespace-nowrap lg:mx-auto lg:w-auto lg:overflow-visible lg:px-0 xl:gap-2">
          {bolimlar.map((b, i) => (
            <a key={b} href={`#${b}`} aria-current={i === faol ? 'location' : undefined} className="eshikcha">
              <span>{t.menyu[b]}</span>
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}
