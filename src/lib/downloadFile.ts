/**
 * Quanto si aspetta prima di liberare l'indirizzo temporaneo del file.
 *
 * **Non si libera subito dopo `click()`**, ed è il difetto che questo helper esiste per non avere:
 * `click()` su un `<a download>` **avvia** il salvataggio, non lo completa, e un browser che trova
 * l'indirizzo già revocato può scrivere un file vuoto o fallire (il sospetto già noto su
 * `downloadBackup`, `src/db/backup.ts`, che ha ancora il difetto e adotterà questo helper).
 *
 * **Sessanta secondi sono un compromesso, non una prova.** Sono più di quanto un browser impieghi
 * a leggere un file di qualche megabyte, e poco rispetto alla memoria che un `Blob` tiene occupata
 * finché l'indirizzo è vivo (FileSaver.js usa quaranta). Nel programma desktop il download passa da
 * `electron/downloads.ts` e dalla finestra di salvataggio di Windows, che resta aperta quanto vuole
 * l'utente: è probabile che il contenuto sia già stato letto quando il download parte, e quindi che
 * la revoca dopo la scelta del percorso sia innocua — ma **non è stato provato dentro Electron**, e
 * un salvataggio oltre il ritardo è il caso da provare a mano con `npm run electron:start`.
 */
export const OBJECT_URL_REVOKE_DELAY_MS = 60_000

/**
 * Scrive un file sul disco di chi usa il programma, con un `<a download>`.
 *
 * **Non usa mai `window.open(blob:…)`**: nel programma desktop il gestore delle finestre lo nega in
 * silenzio (`setWindowOpenHandler` in `electron/window.ts`), e un file «aperto» invece che scaricato
 * sparisce senza un errore. Per i documenti si scarica, non si apre.
 *
 * L'anchor è **agganciato al documento** per il click e tolto subito dopo: alcuni browser ignorano
 * un `click()` su un elemento staccato. La revoca dell'indirizzo è nel `finally`, e quindi
 * programmata anche se il click solleva.
 *
 * `content` è un testo o dei byte. Per un CSV il BOM sta **nel testo**: `Blob` codifica in UTF-8 e
 * lo scrive come i tre byte che Excel cerca.
 */
export function downloadFile(content: BlobPart, fileName: string, mimeType: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: mimeType }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.rel = 'noopener'
  link.style.display = 'none'
  document.body.appendChild(link)
  try {
    link.click()
  } finally {
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), OBJECT_URL_REVOKE_DELAY_MS)
  }
}
