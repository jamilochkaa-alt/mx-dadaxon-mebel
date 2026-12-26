import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useTil } from '../i18n'
import { telegramHavola } from '../telegram'

const maydon = 'mt-2 w-full rounded-3xl border border-matn/25 bg-yuza px-4 py-3 outline-none transition focus:border-oltin-toq'

export default function Ariza() {
  const { t } = useTil()
  const f = t.forma
  const [xarita, setXarita] = useState('')
  const [holat, setHolat] = useState<'' | 'qidirilmoqda' | 'xato'>('')
  const [havola, setHavola] = useState('')
  const [yuborish, setYuborish] = useState<'' | 'ketyapti' | 'ketdi'>('')

  // "O'zing yig'" bo'limidagi tanlov shu formaga tushadi
  const zakazMaydon = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    const ol = (e: Event) => {
      const m = zakazMaydon.current
      if (!m) return
      m.value = (e as CustomEvent<string>).detail
      document.getElementById('boglanish')?.scrollIntoView()
    }
    window.addEventListener('zakaz', ol)
    return () => window.removeEventListener('zakaz', ol)
  }, [])

  function joylashuvniOl() {
    if (!navigator.geolocation) return setHolat('xato')
    setHolat('qidirilmoqda')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setXarita(`https://maps.google.com/?q=${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`)
        setHolat('')
      },
      () => setHolat('xato'),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  async function yubor(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const forma = e.currentTarget
    const d = new FormData(forma)
    const qiymat = (k: string) => String(d.get(k) ?? '').trim()
    const matn = [
      f.xabar,
      `${f.ism}: ${qiymat('ism')}`,
      `${f.tel}: ${qiymat('tel')}`,
      `${f.manzil}: ${qiymat('manzil')}`,
      xarita && `${f.xarita}: ${xarita}`,
      `${f.zakaz}: ${qiymat('zakaz')}`,
    ]
      .filter(Boolean)
      .join('\n')
    setHavola('')
    setYuborish('ketyapti')
    try {
      const r = await fetch('/api/ariza', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(d), xarita }),
      })
      if (!r.ok || !(await r.json()).ok) throw new Error('yuborilmadi')
      forma.reset()
      setXarita('')
      setYuborish('ketdi')
    } catch {
      // Zaxira yo'l: ariza mijozning Telegramida tayyor xabar bo'lib ochiladi
      setHavola(telegramHavola(matn))
      setYuborish('')
    }
  }

  return (
    <form onSubmit={yubor} onChange={() => {
        setHavola('')
        if (yuborish === 'ketdi') setYuborish('')
      }} className="mx-auto grid max-w-2xl gap-5 text-left sm:grid-cols-2">
      <label className="text-sm font-semibold">
        {f.ism}
        <input name="ism" required autoComplete="name" maxLength={60} className={maydon} />
      </label>
      <label className="text-sm font-semibold">
        {f.tel}
        <input
          name="tel"
          type="tel"
          required
          defaultValue="+998 "
          autoComplete="tel"
          pattern="\+998[ \(\)\-]*([0-9][ \(\)\-]*){9}|(?!\+998)[+]?([0-9][ \(\)\-]*){9,15}"
          title={f.telXato}
          className={maydon}
        />
      </label>
      <div className="sm:col-span-2">
        <label className="text-sm font-semibold">
          {f.manzil}
          <input name="manzil" required autoComplete="street-address" maxLength={150} className={maydon} />
        </label>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <button
            type="button"
            onClick={joylashuvniOl}
            disabled={holat === 'qidirilmoqda'}
            className="cursor-pointer font-semibold text-oltin-toq underline underline-offset-4 disabled:opacity-60"
          >
            {holat === 'qidirilmoqda' ? f.qidirilmoqda : f.joylashuv}
          </button>
          <span role="status" className="text-matn/70">
            {holat === 'xato' ? f.joyXato : xarita ? f.joyOlindi : ''}
          </span>
        </div>
      </div>
      <label className="text-sm font-semibold sm:col-span-2">
        {f.zakaz}
        <textarea ref={zakazMaydon} name="zakaz" required rows={4} maxLength={1500} placeholder={f.zakazNamuna} className={maydon} />
      </label>
      {/* Spam-botlar uchun tuzoq: odamga ko'rinmaydi */}
      <input name="sayt" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="sm:col-span-2">
        <button type="submit" disabled={yuborish === 'ketyapti'} className="tugma w-full disabled:opacity-60 cursor-pointer rounded-full bg-oltin px-8 py-4 font-semibold text-toq hover:bg-toq hover:text-krem">
          {yuborish === 'ketyapti' ? f.yuborilmoqda : f.yuborish}
        </button>
        <p className="mt-3 text-sm text-matn/70">{f.izoh}</p>
        {yuborish === 'ketdi' && (
          <p role="status" className="mt-3 rounded-3xl bg-toq p-4 text-sm font-semibold text-krem">
            {f.yuborildi}
          </p>
        )}
        {havola && (
          <p role="status" className="mt-3 border border-oltin-toq/40 bg-qum p-4 text-sm">
            {f.tayyor}{' '}
            <a href={havola} target="_blank" rel="noreferrer" className="font-semibold text-oltin-toq underline">
              {f.ochish}
            </a>
          </p>
        )}
      </div>
    </form>
  )
}
