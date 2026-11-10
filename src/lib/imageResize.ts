/**
 * Ridimensiona un'immagine caricata dall'utente, lato client, prima di salvarla come data URL.
 *
 * Nessuna dipendenza nuova: `Image` e `<canvas>` bastano. Il formato di uscita è **PNG**: un logo
 * aziendale è quasi sempre un disegno a pochi colori con sfondo trasparente, non una fotografia —
 * PNG lo comprime bene e, a differenza di JPEG, non riempie la trasparenza di un colore a caso.
 */
import { currentStorageWords } from './storageWords'

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.addEventListener('load', () => resolve(reader.result as string), { once: true })
    reader.addEventListener(
      'error',
      () => reject(reader.error ?? new Error('Lettura del file non riuscita.')),
      { once: true },
    )
    reader.readAsDataURL(file)
  })
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.addEventListener('load', () => resolve(image), { once: true })
    image.addEventListener(
      'error',
      () => reject(new Error("Il file non è un'immagine leggibile.")),
      { once: true },
    )
    image.src = src
  })
}

/**
 * Legge il file, lo ridimensiona **mantenendo l'aspect ratio** dentro un riquadro di
 * `maxDimension` px per lato — mai lo allarga, un'icona piccola non guadagna nulla a essere
 * gonfiata — e restituisce il PNG risultante come data URL.
 */
export async function resizeImageToDataUrl(file: File, maxDimension: number): Promise<string> {
  const original = await readFileAsDataUrl(file)
  const image = await loadImage(original)

  const scale = Math.min(1, maxDimension / image.width, maxDimension / image.height)
  const width = Math.max(1, Math.round(image.width * scale))
  const height = Math.max(1, Math.round(image.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error(currentStorageWords().imageUnsupported)
  ctx.drawImage(image, 0, 0, width, height)

  return canvas.toDataURL('image/png')
}

/** Byte occupati da un data URL: è ciò che finisce nel file di backup, non i pixel decodificati. */
export function dataUrlByteSize(dataUrl: string): number {
  return new Blob([dataUrl]).size
}
