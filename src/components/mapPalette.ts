/**
 * Colori della mappa, tenuti fuori dai token CSS perché MapLibre disegna su canvas e non legge
 * le variabili del foglio di stile.
 *
 * Il percorso è un tratto scuro dentro un bordo chiaro, e nel tema scuro l'opposto. È l'eccezione
 * dichiarata alla regola del monocromatico (D12): le tile di OpenStreetMap sono beige, grigie e
 * verdi, e una linea di un solo colore vi si perde dentro qualunque colore sia. Il doppio tratto è
 * la soluzione cartografica classica e resta in bianco e nero.
 *
 * Deposito e tappa non si distinguono per colore ma per forma — tessera contro cerchio — così la
 * differenza regge anche per chi i colori non li distingue.
 */
export interface MapPalette {
  line: string
  casing: string
  markerBg: string
  markerFg: string
  markerBorder: string
}

export const MAP_PALETTE: Record<'light' | 'dark', MapPalette> = {
  light: {
    line: '#101012',
    casing: '#ffffff',
    markerBg: '#101012',
    markerFg: '#ffffff',
    markerBorder: '#ffffff',
  },
  dark: {
    line: '#f0f0f2',
    casing: '#0b0b0d',
    markerBg: '#f0f0f2',
    markerFg: '#0b0b0d',
    markerBorder: '#0b0b0d',
  },
}
