import type { ID, IsoDate } from '@/entities/types'

/**
 * Le liste da cui si **sceglie** qualcosa che si può archiviare.
 *
 * **La regola generale è «si filtra dove si sceglie, non dove si conta»** —
 * [D26](../../docs/work-plan/00-decisioni-tecniche.md) — ma un menu di scelta ha un caso che le
 * altre liste non hanno, e sbagliarlo è peggio che non filtrare affatto: **il valore già
 * selezionato deve restare dentro anche se è archiviato.** Se sparisce, il `<select>` non trova
 * più la propria opzione, cade sul valore vuoto e l'utente vede «nessuno» dove invece qualcosa
 * c'è; il primo salvataggio successivo scrive quel «nessuno» in archivio, cancellando in silenzio
 * un'assegnazione che nessuno voleva togliere.
 *
 * Sta in un modulo condiviso e non dentro il componente che ne ha avuto bisogno per primo, perché
 * il caso torna identico su ogni anagrafica archiviabile: mezzi su un viaggio, luoghi su una tappa,
 * sedi su un viaggio. Tre copie divergerebbero, e la copia sbagliata sarebbe quella che dimentica
 * l'eccezione — cioè quella che perde dati.
 */
export interface Archivable {
  id: ID
  archivedAt: IsoDate | null
}

export function selectableOptions<T extends Archivable>(rows: readonly T[], selectedId?: ID): T[] {
  return rows.filter((row) => row.archivedAt === null || row.id === selectedId)
}
