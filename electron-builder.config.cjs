/**
 * Configurazione dell'installatore Windows (NSIS). Si usa con `npm run dist:win`.
 *
 * `productName` e `author` **non stanno qui**: electron-builder li legge da `package.json`, che è
 * dove li legge anche Electron a runtime per dare il nome alla cartella dei dati. Dichiararli in due
 * posti li farebbe divergere in silenzio — D41.
 *
 * `appId` invece sì, ed è lo stesso di `APP_ID` in `electron/identity.ts`: un test li confronta,
 * perché Windows raggruppa le finestre e dà il nome alle notifiche in base a quell'identificativo.
 *
 * @type {import('electron-builder').Configuration}
 */
module.exports = {
  appId: 'it.trucktrack.app',
  copyright: 'Truck Track',
  directories: { buildResources: 'resources', output: 'release' },

  // Il pacchetto contiene solo il programma già costruito: il processo principale (`out/`) e la
  // build Vite (`dist/`). Le dipendenze di `package.json` — React, MapLibre, Recharts… — sono già
  // dentro `dist/`, e portarle anche in `node_modules` raddoppierebbe il peso senza servire a nulla.
  files: ['out/**', 'dist/**', 'package.json', '!node_modules'],

  win: {
    target: [{ target: 'nsis', arch: ['x64'] }],
    icon: 'resources/icon.ico',
    // Il nome standard: «Truck Track Setup 1.0.0.exe». La prima alpha (0.0.1) aveva «alpha» nel
    // nome del file; se il committente ne chiede un'altra, si rimette qui e si abbassa la versione.
    artifactName: 'Truck Track Setup ${version} alpha.${ext}',
  },

  nsis: {
    // Procedura guidata a pagine, non il clic unico: si sceglie la cartella e si vede il marchio.
    oneClick: false,
    // Per utente: nessun amministratore, e si installa in %LOCALAPPDATA%\Programs.
    perMachine: false,
    allowToChangeInstallationDirectory: true,
    language: '1040', // italiano

    installerIcon: 'resources/icon.ico',
    uninstallerIcon: 'resources/icon.ico',
    installerSidebar: 'resources/installerSidebar.bmp',
    uninstallerSidebar: 'resources/installerSidebar.bmp',
    installerHeader: 'resources/installerHeader.bmp',

    createDesktopShortcut: true,
    createStartMenuShortcut: true,
    shortcutName: 'Truck Track',
    runAfterFinish: true,

    // I dati dell'utente sopravvivono alla disinstallazione e agli aggiornamenti: sono in
    // %APPDATA%\Truck Track, e disinstallare il programma non deve voler dire perdere un anno di viaggi.
    deleteAppDataOnUninstall: false,
  },
}
