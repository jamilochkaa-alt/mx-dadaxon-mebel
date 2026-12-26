import { useTil } from '../i18n'

export default function Material() {
  const { t } = useTil()
  return (
    <section id="material" className="mx-auto max-w-6xl px-5 py-24">
      <h2 data-ochil className="font-display text-4xl font-semibold md:text-5xl">{t.material.sarlavha}</h2>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1.3fr_1fr]">
        <dl>
          {t.material.royxat.map((m) => (
            <div key={m.nom} data-ochil className="grid gap-1 border-t border-matn/15 py-5 sm:grid-cols-[12rem_1fr] sm:gap-6">
              <dt className="font-display text-2xl font-semibold">{m.nom}</dt>
              <dd className="text-matn/70">{m.matn}</dd>
            </div>
          ))}
        </dl>
        <div data-ochil style={{ '--kechikish': '150ms' } as React.CSSProperties} className="self-start rounded-3xl bg-toq p-8 text-krem">
          <h3 className="font-display text-3xl font-semibold">{t.material.uskuna}</h3>
          <p className="mt-3 text-krem/75">{t.material.uskunaMatn}</p>
          <ul className="mt-6 flex flex-wrap gap-3">
            {['Altendorf', 'HOMAG'].map((u) => (
              <li key={u} className="rounded-full border border-oltin/60 px-5 py-2 font-semibold text-oltin">
                {u}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
