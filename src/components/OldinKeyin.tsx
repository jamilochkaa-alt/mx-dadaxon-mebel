import { useState } from 'react'
import { useTil } from '../i18n'

function Xona({ mebelli }: { mebelli?: boolean }) {
  return (
    <svg viewBox="0 0 900 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 size-full">
      <rect width="900" height="560" fill={mebelli ? '#dcd3c3' : '#cfccc6'} />
      <path d="M0 455H900V560H0z" fill={mebelli ? '#a97c50' : '#a8a49c'} />
      <path d={mebelli ? 'M0 480H900M0 512H900M130 455v25M420 455v25M700 455v25M260 480v32M560 480v32M820 480v32M80 512v48M380 512v48M660 512v48' : 'M60 470l90 60M500 480l70 50M760 465l-60 70'} stroke="#000" strokeOpacity=".16" strokeWidth="2" />
      {!mebelli && <path d="M610 60l26 40-14 30 22 38M120 300l30 22-10 26M330 120h60M330 128h38" stroke="#8d8a83" strokeWidth="2.5" fill="none" />}
      <rect x="345" y="95" width="210" height="210" fill="#f8f7f3" />
      <rect x="357" y="107" width="90" height="186" fill="#b9d3de" />
      <rect x="453" y="107" width="90" height="186" fill="#b9d3de" />
      <path d="M357 250l40-40 50 48v35h-90zM453 262l45-45 45 40v36h-90z" fill="#8fae8c" />
      {mebelli ? (
        <>
          <path d="M328 80h36c6 90-4 160-22 250h-14zM572 80h-36c-6 90 4 160 22 250h14z" fill="#f0e6d6" />
          <rect x="312" y="74" width="276" height="7" fill="#43352a" />
          {[0, 1].map((s) => (
            <g key={s} transform={s ? 'translate(900 0) scale(-1 1)' : undefined}>
              <rect x="0" y="22" width="270" height="433" fill="#7a5238" />
              {[0, 90, 180].map((x) => (
                <g key={x}>
                  <rect x={x + 2} y="26" width="86" height="100" fill="#ece5d8" />
                  <rect x={x + 2} y="130" width="86" height="312" fill={x === 90 ? '#c79f6d' : '#ece5d8'} />
                  <rect x={x === 0 ? x + 78 : x + 7} y="240" width="4" height="70" fill="#2a211b" />
                </g>
              ))}
            </g>
          ))}
          <rect x="270" y="22" width="360" height="44" fill="#ece5d8" />
          <path d="M390 22v44M510 22v44" stroke="#7a5238" strokeWidth="3" />
          <rect x="270" y="66" width="360" height="5" fill="#ffdf9b" />
          <rect x="300" y="312" width="300" height="96" rx="12" fill="#66735c" />
          <path d="M350 312v90M400 312v90M450 312v90M500 312v90M550 312v90" stroke="#4e5a46" strokeWidth="3" />
          <rect x="318" y="372" width="118" height="44" rx="16" fill="#fff" />
          <rect x="464" y="372" width="118" height="44" rx="16" fill="#fff" />
          <path d="M292 408h316l22 96H270z" fill="#f4efe6" />
          <path d="M284 440h332l14 64H270z" fill="#c9764a" />
          <rect x="270" y="500" width="360" height="22" fill="#5b3c28" />
        </>
      ) : (
        <>
          <path d="M450 0v52" stroke="#55524c" strokeWidth="3" />
          <circle cx="450" cy="64" r="13" fill="#f5e6b8" />
          <g fill="#f4f3ef" stroke="#b9b6af" strokeWidth="2">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <rect key={i} x={372 + i * 26} y="335" width="22" height="82" rx="5" />
            ))}
          </g>
          <path d="M40 455V330h70v125M46 360h58M46 392h58M46 424h58" stroke="#8a6a48" strokeWidth="7" fill="none" />
          <path d="M700 455l8-58h74l8 58z" fill="#7f8c93" />
          <ellipse cx="745" cy="397" rx="37" ry="7" fill="#e9e6df" />
        </>
      )}
    </svg>
  )
}

// Barmoq bilan surilsa, bo'sh xona tayyor xonaga aylanadi
export default function OldinKeyin() {
  const { t } = useTil()
  const [joy, setJoy] = useState(50)
  const yorliq = 'absolute top-4 rounded-full bg-black/70 px-4 py-1.5 text-sm font-bold text-white transition-opacity'
  return (
    <section className="bg-qum">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <h2 data-ochil className="font-display text-4xl font-semibold md:text-6xl">{t.oldin.sarlavha}</h2>
        <p className="mt-4 max-w-xl text-matn/75">{t.oldin.matn}</p>
        <div className="solishtir relative mt-10 aspect-4/5 overflow-hidden rounded-3xl sm:aspect-16/9">
          <Xona />
          <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${joy}%)` }}>
            <Xona mebelli />
          </div>
          <span className={`${yorliq} left-4 ${joy < 22 ? 'opacity-0' : ''}`}>{t.oldin.oldin}</span>
          <span className={`${yorliq} right-4 ${joy > 78 ? 'opacity-0' : ''}`}>{t.oldin.keyin}</span>
          <div className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-white" style={{ left: `${joy}%` }}>
            <span className="absolute left-1/2 top-1/2 flex size-14 -translate-1/2 items-center justify-center rounded-full bg-white text-toq shadow-xl">
              <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
              </svg>
            </span>
          </div>
          <input type="range" min={0} max={100} value={joy} aria-label={t.oldin.sarlavha} onChange={(e) => setJoy(+e.target.value)} />
        </div>
      </div>
    </section>
  )
}
