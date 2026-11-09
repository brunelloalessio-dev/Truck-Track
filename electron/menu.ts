import { app, dialog, Menu, type MenuItemConstructorOptions } from 'electron'
import { PRODUCT_NAME } from './identity'

function showAbout(): void {
  void dialog.showMessageBox({
    type: 'info',
    title: PRODUCT_NAME,
    message: `${PRODUCT_NAME} ${app.getVersion()}`,
    detail:
      'I dati restano su questo computer, in %APPDATA%\\Truck Track: disinstallare il programma ' +
      'non li cancella. Per spostarli o metterli al sicuro: Impostazioni → Esporta backup.',
    buttons: ['Chiudi'],
    noLink: true,
  })
}

/**
 * Il menu in italiano. La barra si nasconde da sola (`autoHideMenuBar`) e compare con Alt: le
 * scorciatoie funzionano comunque, e lo spazio sullo schermo resta all'applicazione.
 */
export function buildMenu(isDev: boolean): Menu {
  const view: MenuItemConstructorOptions[] = [
    { role: 'reload', label: 'Ricarica' },
    { role: 'togglefullscreen', label: 'Schermo intero' },
    { type: 'separator' },
    { role: 'zoomIn', label: 'Ingrandisci' },
    { role: 'zoomOut', label: 'Riduci' },
    { role: 'resetZoom', label: 'Dimensione normale' },
  ]
  // Gli strumenti per sviluppatori non servono a chi usa il programma, e aprirli per sbaglio
  // espone la pagina a comandi che non conosce.
  if (isDev)
    view.push({ type: 'separator' }, { role: 'toggleDevTools', label: 'Strumenti sviluppatore' })

  return Menu.buildFromTemplate([
    { label: 'File', submenu: [{ role: 'quit', label: 'Esci' }] },
    {
      label: 'Modifica',
      submenu: [
        { role: 'undo', label: 'Annulla' },
        { role: 'redo', label: 'Ripeti' },
        { type: 'separator' },
        { role: 'cut', label: 'Taglia' },
        { role: 'copy', label: 'Copia' },
        { role: 'paste', label: 'Incolla' },
        { role: 'selectAll', label: 'Seleziona tutto' },
      ],
    },
    { label: 'Visualizza', submenu: view },
    {
      label: 'Finestra',
      submenu: [
        { role: 'minimize', label: 'Riduci a icona' },
        { role: 'close', label: 'Chiudi finestra' },
      ],
    },
    {
      label: 'Aiuto',
      submenu: [{ label: `Informazioni su ${PRODUCT_NAME}`, click: showAbout }],
    },
  ])
}
