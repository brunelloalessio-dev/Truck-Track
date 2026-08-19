/**
 * Il giorno di oggi come lo scrivono le scadenze: **solo il giorno**, senza parte oraria.
 *
 * Sta in un modulo suo perché lo usano tre dialoghi, e perché la parte che si sbaglia non è ovvia:
 * `toISOString()` converte in UTC, quindi alle 23 di sera in Italia restituirebbe **domani**. Un
 * `<input type="date">` mostra il giorno locale, e le due cose devono coincidere o chi registra una
 * voce la sera se la ritrova datata al giorno dopo.
 */
export function todayIso(): string {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

/**
 * Il **giorno** di una data ISO, che sia già un giorno o un istante completo.
 *
 * Serve dove due date vanno confrontate sul calendario e non sull'orologio: un prezzo del
 * carburante entra in vigore la mattina, non alle 14:32, e un viaggio ha una data e non un
 * istante. Senza questo taglio un prezzo salvato con l'ora risulterebbe **posteriore** a un
 * viaggio dello stesso giorno, e quel viaggio verrebbe valorizzato al prezzo precedente per una
 * manciata di ore che nessuno ha inteso scrivere.
 *
 * **Taglia, non converte**: `2026-08-19T23:30:00Z` resta il 19 anche a Vicenza, dove sono già le
 * 01:30 del 20. È voluto — le date del modello sono scritte così come si leggono, e riconvertirle
 * in fuso locale qui sposterebbe di un giorno righe che nessuno ha toccato. Chi ha bisogno del
 * giorno *locale* di adesso usa `todayIso()`, che è l'altra metà di questo modulo.
 */
export function isoDay(value: string): string {
  return value.slice(0, 10)
}
