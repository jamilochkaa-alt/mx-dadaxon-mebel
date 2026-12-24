import { tillar, useTil } from '../i18n'

export default function Header() {
  const { til, setTil, t } = useTil()
  const havolalar = [
    { href: '#yigish', nom: t.menyu.yigish },
    { href: '#katalog', nom: t.menyu.katalog },
    { href: '#material', nom: t.menyu.material },
    { href: '#jarayon', nom: t.menyu.jarayon },
    { href: '#boglanish', nom: t.menyu.boglanish },
  ]

  return (
    <header className="sticky top-0 z-10 border-b border-oltin/30 bg-toq text-krem">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-5 py-3 md:gap-x-8">
        <a href="#" className="font-display text-xl font-bold tracking-wide">
          MX DADAXON <span className="text-oltin">MEBEL</span>
        </a>
        <div role="group" aria-label={t.tilTanlash} className="ml-auto flex overflow-hidden rounded-full border border-oltin/40 md:order-last">
          {tillar.map((x) => (
            <button
              key={x}
              type="button"
              lang={x}
              aria-pressed={x === til}
              onClick={() => setTil(x)}
              className={`cursor-pointer px-2.5 py-2 text-xs font-bold uppercase transition ${
                x === til ? 'bg-oltin text-toq' : 'hover:text-oltin'
              }`}
            >
              {x}
            </button>
          ))}
        </div>
        <nav className="menyu -mx-5 flex w-[calc(100%+2.5rem)] gap-x-5 overflow-x-auto px-5 text-sm whitespace-nowrap md:mx-0 md:px-0 md:gap-x-5 md:ml-auto md:w-auto">
          {havolalar.map((h) => (
            <a key={h.href} href={h.href} className="py-1.5 hover:text-oltin">
              {h.nom}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}
