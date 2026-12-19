import type { Toifa } from '../data/site'

// Mebel chizmalari: [x, y, eni, bo'yi]
type Quti = [number, number, number, number]

const chizmalar: Record<Toifa, { qutilar: Quti[]; chiziqlar: string }> = {
  Oshxona: {
    qutilar: [[40, 30, 80, 70], [120, 30, 80, 70], [200, 30, 80, 70], [360, 30, 0, 0], [40, 160, 80, 90], [120, 160, 80, 90], [200, 160, 80, 90], [290, 30, 70, 220]],
    chiziqlar: 'M36 150H284 M106 75v18 M134 75v18 M266 75v18 M65 176h30 M145 176h30 M225 176h30 M302 130v30',
  },
  Yotoqxona: {
    qutilar: [[90, 90, 220, 80], [90, 170, 220, 50], [110, 140, 80, 30], [210, 140, 80, 30], [30, 180, 50, 60], [320, 180, 50, 60]],
    chiziqlar: 'M90 220v30 M310 220v30 M45 196h20 M335 196h20 M55 180v-40 M40 140h30l-6-22H46z',
  },
  Mehmonxona: {
    qutilar: [[40, 190, 320, 45], [120, 80, 160, 90], [40, 40, 50, 110], [310, 40, 50, 110]],
    chiziqlar: 'M120 190v45 M200 190v45 M280 190v45 M70 212h20 M150 212h20 M230 212h20 M310 212h20 M40 95h50 M310 95h50',
  },
  'Bolalar xonasi': {
    qutilar: [[40, 40, 90, 210], [150, 180, 210, 40], [150, 60, 210, 26], [170, 140, 60, 40]],
    chiziqlar: 'M85 40v210 M75 130v24 M95 130v24 M150 220v30 M360 140v110 M180 60V40h30v20 M230 60l15-26 15 26z',
  },
  Dahliz: {
    qutilar: [[60, 30, 90, 220], [170, 190, 170, 60], [170, 30, 170, 24], [220, 70, 70, 100]],
    chiziqlar: 'M105 30v220 M95 130v24 M115 130v24 M255 190v60 M200 205h25 M285 205h25 M185 54v18 M325 54v18',
  },
  Ofis: {
    qutilar: [[60, 30, 140, 220], [200, 30, 140, 220]],
    chiziqlar: 'M60 85h140 M60 140h140 M60 195h140 M270 30v220 M258 130v26 M282 130v26 M80 85V55h14v30 M100 85V50h14v35 M80 195v-32h40v32',
  },
}

type Props = { toifa: Toifa; jonli?: boolean; className?: string }

export default function Chizma({ toifa, jonli, className = '' }: Props) {
  const { qutilar, chiziqlar } = chizmalar[toifa]
  return (
    <svg
      viewBox="0 0 400 280"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden="true"
      className={`${jonli ? 'chizma-jonli' : ''} ${className}`}
    >
      {qutilar.map(([x, y, w, h]) => (w ? <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} pathLength={1} /> : null))}
      <path d={chiziqlar} pathLength={1} />
      <path d="M20 250H380" pathLength={1} />
    </svg>
  )
}
