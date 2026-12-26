import { flushSync } from 'react-dom'

// Til almashganda eski sahifa kupe eshigidek yon tomonga suriladi, ostidan yangisi chiqadi
export function kupedekOt(almashtir: () => void, tomon: 'chap' | 'ong') {
  const ildiz = document.documentElement
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return almashtir()
  ildiz.dataset.kupe = tomon
  document.startViewTransition(() => flushSync(almashtir)).finished.finally(() => delete ildiz.dataset.kupe)
}
