import { useEffect, useRef, useState } from 'react'
import type { Yigma } from '../data/yigma'
import type { Holat, sahnaYarat } from '../uch/sahna'
import Mebel from './Mebel'

type Props = { y: Yigma; holat?: Holat; bur?: number; bosilsa?: () => void; nom: string; className?: string; rasm?: string }

// 3D ko'rinish. 3D ishlamaydigan eski telefonda oddiy chizma chiqadi
export default function Uch({ y, holat = 'yopiq', bur = -0.42, bosilsa, nom, className = '', rasm }: Props) {
  const joy = useRef<HTMLDivElement>(null)
  const sahna = useRef<ReturnType<typeof sahnaYarat> | null>(null)
  const oxirgi = useRef({ y, holat })
  oxirgi.current = { y, holat }
  const [bor, setBor] = useState<'kut' | 'ha' | 'yoq'>('kut')

  useEffect(() => {
    const el = joy.current!
    let tirik = true
    const kuzat = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        kuzat.disconnect()
        import('../uch/sahna')
          .then((m) => {
            if (!tirik) return
            const s = m.sahnaYarat(el)
            sahna.current = s
            s.qur(oxirgi.current.y)
            s.ochiqlik(oxirgi.current.holat)
            s.bur(bur)
            setBor('ha')
          })
          .catch(() => tirik && setBor('yoq'))
      },
      { rootMargin: '500px' },
    )
    kuzat.observe(el)
    return () => {
      tirik = false
      kuzat.disconnect()
      sahna.current?.yoq()
      sahna.current = null
    }
  }, [bur])

  useEffect(() => sahna.current?.qur(y), [y])
  useEffect(() => sahna.current?.ochiqlik(holat), [holat])

  return (
    <div role="img" aria-label={nom} onClick={() => !sahna.current?.surildimi() && bosilsa?.()} className={`relative overflow-hidden bg-[#d8cfc2] ${className}`}>
      {/* 3D yuklanguncha yoki umuman ochilmasa, tayyor rasm ko'rinadi */}
      {rasm && <img src={rasm} alt="" className="absolute inset-0 size-full object-cover" />}
      <div ref={joy} className={`absolute inset-0 transition-opacity duration-700 ${bor === 'ha' ? '' : 'opacity-0'}`} />
      {bor === 'yoq' && !rasm && <Mebel tur={y.tur} eni={Math.min(y.eni, 440)} boyi={y.boyi} rang={y.rang} material={y.material} className="absolute inset-0 m-auto w-full text-toq" />}
    </div>
  )
}
