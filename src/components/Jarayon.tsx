import { useTil } from '../i18n'

export default function Jarayon() {
  const { t } = useTil()
  return (
    <section id="jarayon" className="bg-toq text-krem">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 md:py-32 lg:grid-cols-[1fr_1.4fr]">
        <h2 data-ochil className="font-display text-4xl font-semibold md:text-6xl">{t.jarayon}</h2>
        <ol>
          {t.qadamlar.map((q, i) => (
            <li key={i} data-ochil style={{ '--kechikish': `${i * 100}ms` } as React.CSSProperties} className="grid grid-cols-[3.5rem_1fr] border-t border-oltin/30 py-8">
              <span className="font-display text-4xl text-oltin">{i + 1}</span>
              <div>
                <h3 className="font-display text-3xl font-semibold">{q.nom}</h3>
                <p className="mt-2 text-krem/70">{q.matn}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
