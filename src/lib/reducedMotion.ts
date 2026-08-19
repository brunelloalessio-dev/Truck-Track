/**
 * La preferenza di sistema «riduci il movimento», letta e osservata.
 *
 * Il CSS la rispetta da solo, dentro `@media (prefers-reduced-motion: reduce)`. I grafici no:
 * l'animazione di Recharts è una proprietà del componente, non una regola di stile, e il valore
 * predefinito della libreria — un secondo e mezzo — è sei volte la durata massima ammessa dalle
 * _Regole grafiche_. Va quindi impostata, e sotto quella preferenza spenta.
 *
 * Non è una gentilezza: per alcune persone il movimento sullo schermo è la differenza fra usare
 * lo strumento e stare male.
 */

function query(): MediaQueryList | undefined {
  return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
}

export function prefersReducedMotion(): boolean {
  return query()?.matches ?? false
}

export function subscribeReducedMotion(listener: () => void): () => void {
  const list = query()
  list?.addEventListener('change', listener)
  return () => list?.removeEventListener('change', listener)
}
