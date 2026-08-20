/**
 * Il parametro con cui si chiede alla pagina dei viaggi di aprire subito il form.
 *
 * Nasce con il percorso guidato: la sua schermata finale promette «senza aprire un form da solo», e
 * un collegamento a `/trips` lascerebbe l'ultimo passo da indovinare — un elenco vuoto con un
 * pulsante da cercare. Sta in un modulo proprio perché il nome del parametro lo scrivono in due:
 * chi porta a quella pagina e chi lo legge una volta arrivati.
 */
export const NEW_TRIP_PARAM = 'nuovo'

/** L'indirizzo che apre l'elenco dei viaggi con il form del viaggio nuovo già aperto. */
export const NEW_TRIP_LINK = `/trips?${NEW_TRIP_PARAM}=1`
