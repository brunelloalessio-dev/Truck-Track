/**
 * Il minimo di XML che servono GPX e KML: l'escape, e due costruttori di elemento.
 *
 * **L'escape è la parte che si sbaglia.** Le cinque entità non bastano: XML 1.0 **vieta** certi
 * caratteri anche scritti come entità (`&#0;` non è un documento ben formato), e una nota incollata
 * da un altro programma può portarsi dietro un carattere di controllo. Un file con un solo byte
 * illegale viene respinto per intero dal navigatore, non «corretto» — quindi quei caratteri si
 * tolgono, non si trasformano.
 */

/** Il `Char` di XML 1.0: tabulazione, a capo, ritorno carrello e gli intervalli stampabili. */
function isXmlChar(codePoint: number): boolean {
  return (
    codePoint === 0x9 ||
    codePoint === 0xa ||
    codePoint === 0xd ||
    (codePoint >= 0x20 && codePoint <= 0xd7ff) ||
    (codePoint >= 0xe000 && codePoint <= 0xfffd) ||
    (codePoint >= 0x10000 && codePoint <= 0x10ffff)
  )
}

const ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
}

/**
 * Il testo come può stare dentro un elemento o un attributo.
 *
 * Il ciclo scorre per **punti di codice**, non per unità: una sostituzione isolata (metà di una
 * coppia surrogata, che JavaScript ammette in una stringa) ricade fuori da ogni intervallo valido
 * e viene tolta, mentre una coppia intera — un'emoji in una nota — passa intatta.
 */
export function escapeXml(text: string): string {
  let escaped = ''
  for (const char of text) {
    const codePoint = char.codePointAt(0) ?? 0
    if (!isXmlChar(codePoint)) continue
    escaped += ENTITIES[char] ?? char
  }
  return escaped
}

/** Un elemento con testo: il contenuto è **sempre** passato dall'escape, non si dimentica. */
export function xmlText(name: string, value: string, attributes = ''): string {
  return `<${name}${attributes}>${escapeXml(value)}</${name}>`
}

/** Un blocco di righe già costruite, indentato di due spazi per livello. */
export function indentLines(lines: readonly string[], levels: number): string[] {
  const pad = '  '.repeat(levels)
  return lines.map((line) => `${pad}${line}`)
}

export const XML_DECLARATION = '<?xml version="1.0" encoding="UTF-8"?>'
