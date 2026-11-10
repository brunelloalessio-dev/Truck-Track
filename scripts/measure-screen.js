/*
 * Il giro di misura di una schermata di Truck Track, da valutare dentro la pagina.
 *
 * Si incolla in `javascript_tool` (o nella console) così com'è: è un'espressione che restituisce
 * un oggetto serializzabile. La skill che lo usa è `.claude/skills/measure-screen/SKILL.md`.
 *
 * **Perché sta in un file invece che riscriverlo ogni volta.** Non per risparmiare battute: perché
 * porta con sé sei trappole che sono già costate difetti veri o rilievi falsi, e chi lo
 * riscrive a memoria ne reintroduce almeno una — è successo.
 *
 *   1. **Non si misura il documento.** In questa applicazione la pagina non scorre nel documento,
 *      scorre dentro `<main>`, che ha `overflow-y: auto` — e un elemento che non è `visible` su un
 *      asse assorbe lo sbordo dell'altro e se lo tiene. Il documento restava pulito mentre il
 *      cruscotto sbordava di 71 px. È D22, e fu trovato per caso.
 *   2. **Non basta guardare i contenitori che scorrono.** Un elemento con `overflow: visible` più
 *      largo del proprio riquadro non fa scorrere niente e non compare nella misura precedente:
 *      **dipinge il testo fuori dal proprio bordo**. Sono i 21 px del pulsante di esportazione, i
 *      119 del pulsante dei mezzi, i 26 del promemoria di backup su ogni pagina.
 *   3. **Lo sbordo voluto si separa da quello che nessuno ha chiesto.** Un `truncate` è
 *      `overflow: hidden` e taglia con i puntini: è la risposta giusta, non un difetto. D35 ha
 *      perso un giro su «Linea Adriatica» proprio per questo, e la prima versione di questo file
 *      ci è ricascata dentro alla prima prova.
 *   4. **Un bersaglio non si misura con `getBoundingClientRect`.** L'area si può allargare con uno
 *      pseudo-elemento, che il riquadro non vede: si misura **che cosa risponde davvero al tocco**,
 *      con `elementFromPoint` sui punti medi dei lati del quadrato richiesto — non sugli angoli,
 *      che con `rounded-lg` cadono fuori dalla forma e restituiscono il genitore.
 *   5. **`elementFromPoint` restituisce `null` fuori dallo schermo**, quindi un controllo sotto la
 *      piega risulterebbe minuscolo senza esserlo — misurato: 17 falsi positivi su una pagina
 *      sola. Ogni controllo viene portato in vista prima di essere sondato, e la posizione di
 *      scorrimento è rimessa dov'era.
 *   6. **Un `<tspan>` di un grafico Recharts non ha uno `scrollWidth` che significhi «sbordo».**
 *      L'SVG non impagina per box CSS: la posizione del testo la decide la libreria via `x`/`dx`,
 *      non un flusso a blocco, e `scrollWidth`/`clientWidth` su quei nodi tornano numeri che non
 *      corrispondono a niente di dipinto fuori posto — verificato a schermo sulle etichette di
 *      «Ripartizione del costo» del blocco 7: nessuno sbordo visibile, il grafico stava dentro la
 *      sua scheda. Il testo dentro `<svg>` (tspan, text) è escluso dallo sbordo dipinto, come i
 *      grafici lo sono già dai bersagli sotto misura.
 *   7. **Uno pseudo-elemento che esce apposta conta come sbordo dipinto, e non è un difetto.**
 *      `Switch` allarga l'area toccabile con `before:-inset-x-1`, quindi il suo `scrollWidth`
 *      supera di 4 px la larghezza del riquadro — su **ogni** schermata che contenga un
 *      interruttore, `/settings` e `/fleet` comprese, che nessun blocco recente ha toccato. È
 *      l'eccezione dichiarata di [D19] vista dal lato della misura. Non è chiusa qui dentro:
 *      distinguere uno pseudo-elemento voluto da uno sbordo vero vorrebbe dire sapere **perché**
 *      un elemento sborda, e questo file misura, non interpreta. Trovata nel blocco 9.
 *   8. **Un controllo disabilitato risulta sempre `0/4`, e non è un bersaglio sotto misura.**
 *      `Button` porta `disabled:pointer-events-none`, quindi `elementFromPoint` su un pulsante
 *      spento restituisce il genitore in tutti e quattro i punti — anche quando il riquadro è
 *      84×44, cioè il doppio del minimo. **Il rilievo si legge guardando `box`**: se le due misure
 *      superano già il minimo richiesto, è questa trappola e non un difetto. Trovata nel blocco
 *      9 bis sul pulsante «Verifica» della chiave ORS, che nasce spento perché il campo è vuoto —
 *      e vale identica sulla stessa scheda in `/settings`. Non è chiusa qui dentro per la ragione
 *      del punto 7: un pulsante spento **davvero** non risponde al tocco, e dire se questo sia un
 *      difetto vuol dire sapere se doveva essere spento.
 *

 * E una trappola di lettura, da D13: nel browser automatico `document.hidden` è vero, quindi non
 * avanzano fotogrammi né transizioni e **nessuna notifica di ridimensionamento viene consegnata**.
 * Le misure di layout invece sono valide, e lo scorrimento pure. Il risultato porta `hidden`
 * scritto, per non dimenticarlo.
 */
;(() => {
  const WANTED_TOUCH = 44
  const WANTED_MOUSE = 24

  /*
   * Le eccezioni dichiarate, con l'ADR che le motiva. Stanno qui e non nella testa di chi legge il
   * risultato, o alla terza schermata tornano a sembrare difetti — e alla quinta si «correggono».
   */
  const DECLARED = [
    { match: (el) => el.closest('[role="switch"]'), why: 'interruttore di Switch — D19' },
    { match: (el) => el.closest('.maplibregl-marker'), why: 'segnaposto sulla mappa, 26 px — D35' },
    {
      match: (el) => el.closest('[data-sonner-toast]'),
      why: 'chiusura della notifica, 20 px — D35',
    },
    // Un grafico è focalizzabile da tastiera ma non è un controllo che si centra col dito: la
    // regola dei 44 px parla di bersagli, e la superficie di Recharts non lo è.
    { match: (el) => el.closest('.recharts-wrapper') || el.tagName === 'svg', why: 'grafico' },
  ]

  const describe = (el) => {
    const id = el.id ? `#${el.id}` : ''
    const cls = typeof el.className === 'string' ? `.${el.className.trim().split(/\s+/)[0]}` : ''
    const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 34)
    return `${el.tagName.toLowerCase()}${id}${cls}${text ? ` «${text}»` : ''}`
  }

  /*
   * **Con un dialogo aperto si misura il dialogo, non la pagina sotto.** Radix mette un velo sul
   * resto: ogni controllo della pagina risponde al tocco con il velo e risulta `0/4`, e la misura
   * intera è inutilizzabile — trovato due volte nella seconda ondata del blocco 10, e aggirato a
   * mano. Se c'è un `[role="dialog"]` aperto, tutto ciò che segue legge solo lì dentro; il risultato
   * porta `scope` scritto, per non scambiare la misura di un dialogo per quella della schermata.
   */
  const dialog = document.querySelector('[role="dialog"]')
  const root = dialog || document
  const all = [...root.querySelectorAll('*')]
  const visible = (el) => {
    const rect = el.getBoundingClientRect()
    return rect.width > 0 && rect.height > 0
  }

  /* ---- 1. lo sbordo che fa scorrere: contenitori con overflow auto/scroll, `main` compreso ---- */
  const scrollOverflow = []
  /* ---- e quello voluto: un `truncate` è `overflow: hidden`, e tagliare è la risposta giusta ---- */
  const clipped = []
  const top = dialog || document.documentElement
  for (const el of [top, ...all]) {
    const style = getComputedStyle(el)
    const axes = style.overflowX + ' ' + style.overflowY
    if (!/auto|scroll|hidden/.test(axes) && el !== top) continue
    const over = el.scrollWidth - el.clientWidth
    if (over <= 1) continue
    const entry = { el: describe(el), over }
    if (style.overflowX === 'hidden') clipped.push(entry)
    else scrollOverflow.push(entry)
  }

  /* ---- 2. lo sbordo dipinto: contenuto più largo del riquadro, con overflow visibile ---- */
  const paintedOverflow = []
  for (const el of all) {
    if (!visible(el)) continue
    // Il testo di un grafico Recharts (tspan/text dentro <svg>) non impagina a blocco: la
    // trappola 6 qui sopra spiega perché il suo scrollWidth non è mai un vero sbordo.
    if (el instanceof SVGElement) continue
    if (getComputedStyle(el).overflowX !== 'visible') continue
    const over = el.scrollWidth - el.clientWidth
    if (over > 1) paintedOverflow.push({ el: describe(el), over })
  }

  /* ---- 3. i bersagli, misurati su ciò che risponde davvero al tocco ---- */
  const touch = matchMedia('(pointer: coarse)').matches || innerWidth < 1024
  const wanted = touch ? WANTED_TOUCH : WANTED_MOUSE
  const controls = [
    ...root.querySelectorAll(
      'button, a[href], input, select, textarea, [role="button"], [role="tab"], [tabindex]:not([tabindex="-1"])',
    ),
  ].filter(visible)

  const scroller = dialog || document.querySelector('main') || document.scrollingElement
  const restore = scroller ? scroller.scrollTop : 0
  const small = []
  const unreachable = []

  for (const el of controls) {
    // Senza questo, un controllo sotto la piega dà `elementFromPoint` nullo in tutti i punti e
    // risulta minuscolo pur essendo grande: 17 falsi positivi su una pagina sola, misurati.
    el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight) {
      // Non è un difetto: è un elemento che sta fuori dallo schermo per costruzione, come il
      // collegamento «Vai al contenuto», che compare solo a fuoco.
      unreachable.push(describe(el))
      continue
    }
    const half = wanted / 2 - 1
    // **I punti medi dei lati, non gli angoli.** Gli angoli di un quadrato cadono fuori da un
    // controllo con i bordi arrotondati — `rounded-lg` sono 8 px di raggio — e `elementFromPoint`
    // vi restituisce il genitore: misurati, cinque pulsanti da 44×44 esatti risultavano 0/4. I
    // punti medi stanno sulle mediane, dove il raggio non arriva, e continuano a cadere **fuori**
    // da un controllo che è davvero più piccolo del quadrato richiesto.
    const probes = [
      [cx - half, cy],
      [cx + half, cy],
      [cx, cy - half],
      [cx, cy + half],
    ]
    // Il bersaglio vale se in tutti e quattro risponde questo controllo o un suo discendente: è
    // così che un'area allargata con uno pseudo-elemento viene contata per ciò che è.
    const reached = probes.filter(([x, y]) => {
      const hit = document.elementFromPoint(x, y)
      return hit && (hit === el || el.contains(hit))
    }).length
    if (reached === 4) continue
    const declared = DECLARED.find((item) => item.match(el))
    small.push({
      el: describe(el),
      box: `${Math.round(rect.width)}×${Math.round(rect.height)}`,
      reached: `${reached}/4`,
      declared: declared ? declared.why : null,
    })
  }
  if (scroller) scroller.scrollTop = restore

  const smallTargets = small.filter((item) => !item.declared)
  return {
    url: location.pathname,
    scope: dialog ? `dialogo «${describe(dialog)}»` : 'pagina intera',
    viewport: `${innerWidth}×${innerHeight}`,
    documentHidden: document.hidden,
    mode: touch ? `touch: — servono ${wanted} px` : `mouse — servono ${wanted} px`,
    controlsProbed: controls.length - unreachable.length,
    scrollOverflow,
    paintedOverflow,
    smallTargets,
    clippedOnPurpose: clipped.length,
    declaredExceptions: small.filter((item) => item.declared).length,
    offScreenByDesign: unreachable,
    verdict:
      scrollOverflow.length === 0 && paintedOverflow.length === 0 && smallTargets.length === 0
        ? 'pulita'
        : 'da guardare',
  }
})()
