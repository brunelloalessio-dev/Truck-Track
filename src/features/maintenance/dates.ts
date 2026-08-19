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
