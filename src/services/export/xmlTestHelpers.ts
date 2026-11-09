/**
 * Aiuti dei test di GPX e KML: leggere un XML **con un parser vero** e dire se è ben formato.
 *
 * `jsdom` porta un `DOMParser` che segue la sintassi di XML: un `&` non scritto come entità, un tag
 * non chiuso o un carattere illegale producono un `<parsererror>`. È ciò che prova che il file si
 * apre in un lettore severo, e **non** che rispetti lo schema XSD: la buona formazione è la parte
 * che questi test sanno garantire, e il resto lo deve provare un navigatore vero.
 */

export function parseXml(xml: string): Document {
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  const error = doc.getElementsByTagName('parsererror')[0]
  if (error) throw new Error(`XML non ben formato: ${error.textContent}`)
  return doc
}

/** Gli elementi figli diretti di un nodo, nell'ordine in cui compaiono. */
export function childNames(element: Element): string[] {
  return [...element.children].map((child) => child.localName)
}

/** Il testo del primo figlio diretto con quel nome. */
export function childText(element: Element, name: string): string | undefined {
  return [...element.children].find((child) => child.localName === name)?.textContent ?? undefined
}
