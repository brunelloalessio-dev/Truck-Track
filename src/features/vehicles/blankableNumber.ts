/**
 * Il valore di un campo numerico che può restare **in bianco**, dove vuoto non è zero.
 *
 * Serve ai tre campi facoltativi del mezzo — bancali, consumo elettrico, autonomia elettrica — e
 * non è la ripetizione di `parseDecimal`: quello legge il testo che una persona sta digitando,
 * questo legge ciò che `react-hook-form` consegna a `setValueAs`, che non è sempre una stringa.
 *
 * **`Number(null)` vale zero, ed è il modo esatto in cui questa cosa si sbaglia.** Un campo mai
 * toccato il cui valore iniziale è `null` arriva qui come `null`, non come stringa vuota: un
 * controllo sul solo `''` lo trasformerebbe in uno zero, cioè in «questo mezzo ha zero posti a
 * pavimento» o «questo plug-in non consuma corrente» — due affermazioni che nessuno ha fatto, e
 * che nessuna schermata distingue più da un dato inserito davvero.
 */
export function blankableNumber(raw: unknown): number | null {
  if (raw === null || raw === undefined) return null
  if (typeof raw === 'string' && raw.trim() === '') return null
  const parsed = Number(raw)
  // Un testo che non è un numero resta un'assenza: `NaN` passerebbe la validazione di tipo di Zod
  // solo per riemergere come «—» in ogni schermata che lo formatta.
  return Number.isFinite(parsed) ? parsed : null
}
