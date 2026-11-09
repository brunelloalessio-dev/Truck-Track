import type { Session } from 'electron'
import { isPermissionAllowed } from './permissionPolicy'

/**
 * Nega alla pagina i permessi del browser che il programma non usa (`permissionPolicy.ts` dice quali
 * concede, e perché sono proprio quelli). **Va chiamata prima di creare la finestra**.
 *
 * Servono i **due** gestori: quello delle richieste riceve ciò che la pagina chiede, quello dei
 * controlli risponde a `permissions.query()` e a `navigator.storage.persisted()`. Il secondo è quello
 * che conta per l'archivio: con un solo gestore la richiesta passerebbe e il controllo no, o
 * viceversa. Il gestore dei dispositivi (HID, seriale, USB) nega sempre: non c'è nulla da collegare.
 */
export function hardenSession(session: Session, devUrl?: string): void {
  session.setPermissionRequestHandler((_webContents, permission, callback, details) => {
    callback(isPermissionAllowed(permission, details.requestingUrl, devUrl))
  })
  // `webContents` può essere nullo (un controllo che non viene da una pagina): la decisione non lo usa.
  session.setPermissionCheckHandler((_webContents, permission, requestingOrigin, details) =>
    isPermissionAllowed(permission, details.requestingUrl || requestingOrigin, devUrl),
  )
  session.setDevicePermissionHandler(() => false)
}
