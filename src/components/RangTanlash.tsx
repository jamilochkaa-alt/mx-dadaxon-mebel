import { useState } from 'react'

// Faqat namunada ko'rinadi (npm run build -- --mode namuna)
export default function RangTanlash() {
  const [yangi, setYangi] = useState(false)
  function tanla(x: boolean) {
    setYangi(x)
    document.documentElement.dataset.rang = x ? 'yongoq' : ''
  }
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 bg-white px-3 py-2 text-sm text-black">
      <b>Sayt rangi:</b>
      {[false, true].map((x) => (
        <button key={String(x)} type="button" aria-pressed={yangi === x} onClick={() => tanla(x)} className={`min-h-10 cursor-pointer rounded-full border border-black px-4 font-semibold ${yangi === x ? 'bg-black text-white' : ''}`}>
          {x ? '2. Yangi (yong‘oq)' : '1. Hozirgi (yashil)'}
        </button>
      ))}
    </div>
  )
}
