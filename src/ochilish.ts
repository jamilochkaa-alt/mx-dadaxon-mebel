import { useEffect } from 'react'

// [data-ochil] belgili bloklar ekranga kirganda sokin "ochiladi".
// Yuklanish ekrani kamida shu vaqt turadi, shunda logotip animatsiyasi ko'rinadi.
const KAMIDA = 1600

export function useOchilish() {
  useEffect(() => {
    let kuzatuvchi: IntersectionObserver | undefined
    let yangilar: MutationObserver | undefined

    const boshla = () => {
      kuzatuvchi = new IntersectionObserver(
        (lar) => {
          for (const l of lar) {
            if (!l.isIntersecting) continue
            ;(l.target as HTMLElement).dataset.korindi = ''
            kuzatuvchi!.unobserve(l.target)
          }
        },
        { rootMargin: '0px 0px -8% 0px' },
      )
      const kuzat = () => document.querySelectorAll('[data-ochil]:not([data-korindi])').forEach((e) => kuzatuvchi!.observe(e))
      kuzat()
      // katalog filtri yangi kartalar qo'shganda ham ishlasin
      yangilar = new MutationObserver(kuzat)
      yangilar.observe(document.body, { childList: true, subtree: true })
    }

    const taymer = window.setTimeout(
      () => {
        const ekran = document.getElementById('yuklanish')
        ekran?.classList.add('ketdi')
        window.setTimeout(() => ekran?.remove(), 700)
        boshla()
      },
      document.getElementById('yuklanish') ? Math.max(0, KAMIDA - performance.now()) : 0,
    )

    return () => {
      window.clearTimeout(taymer)
      kuzatuvchi?.disconnect()
      yangilar?.disconnect()
    }
  }, [])
}
