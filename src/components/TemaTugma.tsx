import { useState } from 'react'
import { flushSync } from 'react-dom'
import { useTil } from '../i18n'

export default function TemaTugma() {
  const { til } = useTil()
  const [tun, setTun] = useState(() => document.documentElement.dataset.tema === 'tun')
  const nom = { uz: ['Kunduzgi rejim', 'Tungi rejim'], ru: ['Дневной режим', 'Ночной режим'] }[til][tun ? 0 : 1]

  function almashtir() {
    const yangi = !tun
    const qoy = () => {
      flushSync(() => setTun(yangi))
      document.documentElement.dataset.tema = yangi ? 'tun' : 'kun'
      try {
        localStorage.setItem('tema', yangi ? 'tun' : 'kun')
      } catch {
        // saqlab bo'lmasa ham rejim almashadi
      }
    }
    // qo'llab-quvvatlaydigan brauzerda ranglar sokin eriydi
    if (document.startViewTransition) document.startViewTransition(qoy)
    else qoy()
  }

  const belgi = 'absolute size-5 transition duration-500 ease-out'
  return (
    <button
      type="button"
      onClick={almashtir}
      aria-label={nom}
      title={nom}
      className="tugma relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-oltin/40 text-oltin hover:bg-oltin hover:text-toq"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className={`${belgi} ${tun ? 'scale-50 -rotate-90 opacity-0' : ''}`}>
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
      </svg>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className={`${belgi} ${tun ? '' : 'scale-50 rotate-90 opacity-0'}`}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19" />
      </svg>
    </button>
  )
}
