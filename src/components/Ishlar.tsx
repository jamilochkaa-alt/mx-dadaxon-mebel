import { useState } from 'react'
import { videolar } from '../data/site'
import { useTil } from '../i18n'

// Rasm ustidagi dumaloq tugma bosilganda video ochiladi va ovozli ijro bo'ladi.
// Sahifa ochilganda faqat kichik rasm yuklanadi, video emas.
function VideoKarta({ src, poster, nomi, belgi }: { src: string; poster: string; nomi: string; belgi?: string }) {
  const { t } = useTil()
  const [ochiq, setOchiq] = useState(false)

  return (
    <figure data-ochil className="w-full max-w-72">
      <div className="relative aspect-9/16 overflow-hidden rounded-3xl bg-toq">
        {ochiq ? (
          <video src={src} poster={poster} controls autoPlay playsInline className="size-full object-cover" />
        ) : (
          <button
            type="button"
            onClick={() => setOchiq(true)}
            aria-label={`${t.ishlar.ijro}: ${nomi}`}
            className="group absolute inset-0 cursor-pointer"
          >
            <img src={poster} alt={nomi} loading="lazy" className="size-full object-cover transition duration-700 group-hover:scale-105" />
            <span className="absolute inset-0 bg-toq/15 transition group-hover:bg-toq/5" />
            <span className="absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-oltin text-toq shadow-xl transition group-hover:scale-110">
              <svg viewBox="0 0 24 24" className="ml-1 size-7" fill="currentColor" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </button>
        )}
        {belgi && (
          <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-krem px-3 py-1 text-xs font-bold text-toq">
            {belgi}
          </span>
        )}
      </div>
      <figcaption className="mt-4 font-display text-xl font-semibold">{nomi}</figcaption>
    </figure>
  )
}

export default function Ishlar() {
  const { til, t } = useTil()
  if (videolar.length === 0) return null

  return (
    <section id="ishlar" className="bg-qum/60">
      <div className="mx-auto max-w-6xl px-5 py-24 md:py-32">
        <h2 data-ochil className="font-display text-4xl font-semibold md:text-6xl">{t.ishlar.sarlavha}</h2>
        <p className="mt-4 max-w-xl text-matn/70">{t.ishlar.izoh}</p>
        <div className="mt-12 flex flex-wrap justify-center gap-8 md:justify-start">
          {videolar.map((v) => (
            <VideoKarta key={v.src} src={v.src} poster={v.poster} nomi={v.nomi[til]} belgi={v.belgi} />
          ))}
        </div>
      </div>
    </section>
  )
}
