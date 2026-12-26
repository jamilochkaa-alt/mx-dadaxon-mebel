import { useState, type FormEvent } from 'react'
import { useTil } from '../i18n'
import { savatdanOl, savatniBoshat, useSavat } from '../savat'
import { telegramHavola } from '../telegram'

const maydon = 'mt-2 w-full rounded-3xl border border-matn/25 bg-yuza px-4 py-3 text-base outline-none transition focus:border-oltin-toq'

export default function Ariza({ className = 'mx-auto max-w-2xl gap-5 sm:grid-cols-2' }: { className?: string }) {
  const { t } = useTil()
  const f = t.forma
  const [havola, setHavola] = useState('')
  const [yuborish, setYuborish] = useState<'' | 'ketyapti' | 'ketdi'>('')

  const savat = useSavat()

  async function yubor(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const forma = e.currentTarget
    const d = new FormData(forma)
    const qiymat = (k: string) => String(d.get(k) ?? '').trim()
    const zakaz = [...savat.map((x) => x.matn), qiymat('zakaz')].filter(Boolean).join('\n\n')
    const matn = [
      f.xabar,
      `${f.ism}: ${qiymat('ism')}`,
      `${f.tel}: ${qiymat('tel').replace(/[^\d+]/g, '')}`,
      `${f.manzil}: ${qiymat('manzil')}`,
      `${f.zakaz}: ${zakaz}`,
    ].join('\n')
    setHavola('')
    setYuborish('ketyapti')
    try {
      const r = await fetch('/api/ariza', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(d), zakaz }),
      })
      if (!r.ok || !(await r.json()).ok) throw new Error('yuborilmadi')
      forma.reset()
      savatniBoshat()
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
      }} className={`grid text-left ${className}`}>
      {savat.length > 0 && (
        <ul className="col-span-full grid grid-cols-1 gap-2.5">
          {savat.map((x) => (
            <li key={x.id} className="tanlov-karta">
              {x.rasm && <img src={x.rasm} alt="" className="h-20 w-24 flex-none rounded-2xl object-cover max-[359px]:w-16" />}
              <div className="min-w-0 flex-1">
                <b className="block font-bold">{x.nomi}</b>
                <span className="mt-1 line-clamp-2 text-sm text-matn/75">{x.matn.split('\n').slice(2).join(', ') || f.tanlandi}</span>
              </div>
              <button type="button" onClick={() => savatdanOl(x.id)} aria-label={`${f.olibTashla}: ${x.nomi}`} className="grid size-11 flex-none cursor-pointer place-items-center rounded-full text-matn/75 transition hover:bg-matn/10 hover:text-matn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className="size-5">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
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
          defaultValue="+998"
          autoComplete="tel"
          pattern="\+998[ \(\)\-]*([0-9][ \(\)\-]*){9}|(?!\+998)[+]?([0-9][ \(\)\-]*){9,15}"
          title={f.telXato}
          className={maydon}
        />
      </label>
      <label className="col-span-full text-sm font-semibold">
        {f.manzil}
        <input name="manzil" required autoComplete="street-address" maxLength={150} placeholder={f.manzilNamuna} className={maydon} />
      </label>
      {!savat.length && (
        <label className="col-span-full text-sm font-semibold">
          {f.zakaz}
          <textarea name="zakaz" required rows={3} maxLength={800} placeholder={f.zakazNamuna} className={maydon} />
        </label>
      )}
      {/* Spam-botlar uchun tuzoq: odamga ko'rinmaydi */}
      <input name="sayt" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="col-span-full">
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
