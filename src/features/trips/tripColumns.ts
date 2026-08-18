/**
 * Le colonne dell'elenco viaggi, dichiarate una volta sola.
 *
 * Prima le larghezze erano scritte due volte — nell'intestazione di `TripsPage` e nella riga di
 * `TripRow` — e non c'era niente che le tenesse insieme: cambiarne una e dimenticare l'altra
 * disallineava l'elenco senza che nulla se ne accorgesse. Qui la stessa stringa la applicano
 * entrambe, quindi disallinearle non è più possibile per distrazione.
 *
 * Le classi descrivono **due impaginazioni della stessa struttura**, non due strutture. Sotto la
 * soglia `tablet` la riga va a capo e diventa una scheda: il nome prende una riga tutta sua
 * (`basis-full`) e sotto restano data e costo, uno per lato. Da `tablet` in su non va più a capo e
 * `order` rimette le celle nell'ordine della tabella, con la data davanti. Un secondo albero di
 * elementi mostrato o nascosto avrebbe duplicato il contenuto, che è esattamente ciò che questo
 * modulo esiste per evitare.
 */
export const TRIP_COLUMNS = {
  date: 'order-2 tablet:order-1 flex-1 tablet:flex-none tablet:w-20',
  name: 'order-1 tablet:order-2 basis-full min-w-0 tablet:basis-auto tablet:flex-1',
  distance: 'order-3 hidden tablet:block w-24 text-right',
  duration: 'order-4 hidden desktop:block w-24 text-right',
  cost: 'order-5 w-24 text-right',
  chevron: 'order-6 w-4 shrink-0',
} as const

/** La riga e l'intestazione condividono anche il modo di andare a capo, non solo le larghezze. */
export const TRIP_ROW_CLASS = 'flex flex-wrap tablet:flex-nowrap items-center gap-x-4 gap-y-1'
