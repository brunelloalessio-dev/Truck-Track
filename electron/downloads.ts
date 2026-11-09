import { app, session } from 'electron'
import { extname, join } from 'node:path'
import { PRODUCT_NAME } from './identity'

/**
 * I file che il programma produce — oggi il backup, domani i formati dello Step 10 — escono da un
 * collegamento `<a download>`, e Electron li passa alla finestra di salvataggio di Windows. Da solo
 * la intitola con l'indirizzo interno (`blob:app://truck-track/…`) e la apre nell'ultima cartella
 * usata: qui le si dà un titolo leggibile, la cartella Documenti e il filtro sul tipo di file.
 *
 * La finestra resta quella nativa e la scelta resta all'utente: non si salva mai in silenzio, perché
 * un backup che finisce in una cartella che nessuno ha scelto è un backup che nessuno ritrova.
 */
export function guideDownloads(): void {
  session.defaultSession.on('will-download', (_event, item) => {
    const name = item.getFilename()
    const extension = extname(name).slice(1)
    item.setSaveDialogOptions({
      title: `${PRODUCT_NAME} — salva il file`,
      defaultPath: join(app.getPath('documents'), name),
      filters: [
        ...(extension
          ? [{ name: `File ${extension.toUpperCase()}`, extensions: [extension] }]
          : []),
        { name: 'Tutti i file', extensions: ['*'] },
      ],
    })
  })
}
