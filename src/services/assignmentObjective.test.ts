import { describe, expect, it } from 'vitest'
import { assignStopsToVehicles, evaluatePlan } from './assignment'
import { carrierOf, ctx, DEPOT, EAST, planOf, stop, vehicle } from './assignment.fixtures'

/**
 * **La funzione obiettivo è il costo in euro**, e questi casi sono il modo in cui si vede: quale
 * mezzo vince, quando conviene aprirne un altro, e quando conviene richiuderlo. Ci sta anche la
 * prova di carico, perché il tempo di calcolo è ciò che decide se questa strada regge.
 */

describe('assignStopsToVehicles — la funzione obiettivo in euro', () => {
  it('preferisce il mezzo che passa già di lì, non quello con il €/km più basso', () => {
    /*
     * È la differenza fra ottimizzare i chilometri e ottimizzare gli euro, e senza geometria non si
     * vedrebbe: `v_caro` ha una tappa bloccata a Trieste, quindi aggiungergli la seconda tappa di
     * Trieste costa quasi zero metri; `v_economico` è vuoto e dovrebbe fare Vicenza-Trieste-Vicenza
     * per intero. Il €/km più basso perde contro i chilometri che non si fanno.
     */
    const expensive = vehicle('v_caro', { costPerKmExtra: 0.5 })
    const cheap = vehicle('v_economico', { costPerKmExtra: 0.01 })
    const stops = [
      stop('pinned', EAST, { demandKg: 10 }),
      stop('vicina', [EAST[0] + 0.01, EAST[1]], { demandKg: 10 }),
    ]

    const result = assignStopsToVehicles({
      ...ctx([expensive, cheap]),
      stops,
      pinned: { pinned: 'v_caro' },
    })

    expect(planOf(result, 'v_caro').stopIds).toContain('vicina')
    expect(planOf(result, 'v_economico').stopIds).toEqual([])
  })

  it('a parità di percorso sceglie il mezzo che costa meno al chilometro', () => {
    const expensive = vehicle('v_caro', { costPerKmExtra: 0.5 })
    const cheap = vehicle('v_economico', { costPerKmExtra: 0.01 })

    const result = assignStopsToVehicles({
      ...ctx([expensive, cheap]),
      stops: [stop('s1', EAST)],
    })

    expect(planOf(result, 'v_economico').stopIds).toEqual(['s1'])
  })

  it("rispetta i blocchi decisi dall'utente anche quando sceglierebbe altrimenti", () => {
    const expensive = vehicle('v_caro', { costPerKmExtra: 0.5 })
    const cheap = vehicle('v_economico', { costPerKmExtra: 0.01 })

    const result = assignStopsToVehicles({
      ...ctx([expensive, cheap]),
      stops: [stop('s1', EAST)],
      pinned: { s1: 'v_caro' },
    })

    expect(planOf(result, 'v_caro').stopIds).toEqual(['s1'])
  })

  it('mette due tappe vicine sullo stesso mezzo invece di dividerle a metà', () => {
    /*
     * **Sembra che non abbia ripartito niente, ed è invece la risposta giusta.** Due tappe a due
     * chilometri l'una dall'altra costano, sul secondo mezzo, un giro andata e ritorno intero fino
     * là; sul primo costano i due chilometri in più. Ripartire per il gusto di usare tutti i mezzi
     * inclusi raddoppierebbe la strada, e la strada è ciò che si paga.
     *
     * Il limite di questa risposta è dichiarato e vive altrove: **la durata massima del turno non è
     * ancora un vincolo**, ed è la ragione vera per cui un capo-piazzale a volte divide comunque.
     * È una delle due caselle morbide che lo Step 07 lascia aperte.
     */
    const a = vehicle('v1', { capacityKg: 10_000 })
    const b = vehicle('v2', { capacityKg: 10_000 })
    const stops = [stop('s1', EAST), stop('s2', [EAST[0] + 0.02, EAST[1]])]

    const result = assignStopsToVehicles({ ...ctx([a, b]), stops })

    expect(planOf(result, 'v1').stopIds).toHaveLength(2)
    expect(planOf(result, 'v2').stopIds).toEqual([])
  })

  it('non apre un secondo giro per una tappa che sul primo costa meno', () => {
    /*
     * **È il difetto che la misura nel browser ha trovato, e questo test è la sua rete.** Con la
     * scelta fatta sul €/km — che per costruzione lascia fuori costo fisso e autista — aprire un
     * mezzo nuovo sembrava gratis, e sei tappe finivano su tre giri costando 1.691 € contro i 989 €
     * dell'assegnazione a un mezzo solo. Qui le due tappe sono **sulla sede**: non aggiungono un
     * metro a nessuno dei due, quindi ciò che decide è solo il costo fisso del secondo mezzo.
     */
    const a = vehicle('v1', { capacityKg: 10_000, fixedCostPerTrip: 20 })
    const b = vehicle('v2', { capacityKg: 10_000, fixedCostPerTrip: 20 })
    const stops = [stop('s1', DEPOT), stop('s2', DEPOT)]

    const result = assignStopsToVehicles({ ...ctx([a, b]), stops })

    // L'ordine fra due tappe sullo stesso punto non significa niente: conta che stiano insieme.
    expect(planOf(result, 'v1').stopIds).toHaveLength(2)
    expect(planOf(result, 'v2').stopIds).toEqual([])
  })

  it('a costo pari preferisce il mezzo meno carico', () => {
    // Il pareggio esiste ma è raro: qui i due giri sono **già aperti** da altrettante tappe
    // bloccate, entrambe sulla sede, quindi la terza costa a tutti e due le stesse ore di sosta e
    // a decidere resta il riempimento.
    const a = vehicle('v1', { capacityKg: 10_000 })
    const b = vehicle('v2', { capacityKg: 10_000 })
    const stops = [
      stop('bloccata1', DEPOT, { demandKg: 300 }),
      stop('bloccata2', DEPOT, { demandKg: 100 }),
      stop('s3', DEPOT, { demandKg: 10 }),
    ]

    const result = assignStopsToVehicles({
      ...ctx([a, b]),
      stops,
      pinned: { bloccata1: 'v1', bloccata2: 'v2' },
    })

    expect(planOf(result, 'v2').stopIds).toContain('s3')
  })
})

describe('assignStopsToVehicles — il miglioramento fra i giri', () => {
  it('svuota il mezzo che si era aperto per una tappa sola, se un altro passa già di lì', () => {
    /*
     * **È la miopia dell'euristica di costruzione, e il caso è costruito perché si veda.** La prima
     * tappa — la più pesante — apre il mezzo piccolo, che al chilometro costa un decimo dell'altro;
     * le due successive non ci stanno più e aprono il grande, che va nello stesso posto. Il giro
     * del piccolo diventa così un viaggio intero per una consegna che il grande farebbe passando.
     *
     * Senza il passaggio di miglioramento la ripartizione resterebbe questa: è esattamente la forma
     * del difetto misurato nel browser, dove 2.199 € diventavano 1.749 € appena una tappa cambiava
     * mezzo a mano.
     */
    const small = vehicle('piccolo', { capacityKg: 1000, costPerKmExtra: 0.01 })
    const big = vehicle('grande', { capacityKg: 5000, costPerKmExtra: 0.5 })
    const stops = [
      stop('pesante', EAST, { demandKg: 1000 }),
      stop('vicina1', [EAST[0] + 0.01, EAST[1]], { demandKg: 500 }),
      stop('vicina2', [EAST[0] + 0.02, EAST[1]], { demandKg: 500 }),
    ]

    const result = assignStopsToVehicles({ ...ctx([small, big]), stops })

    expect(planOf(result, 'piccolo').stopIds).toEqual([])
    expect(planOf(result, 'grande').stopIds).toHaveLength(3)
    expect(planOf(result, 'piccolo').cost.total).toBe(0)
  })

  it('non sposta una tappa bloccata dall’utente, nemmeno per risparmiare', () => {
    const small = vehicle('piccolo', { capacityKg: 1000, costPerKmExtra: 0.01 })
    const big = vehicle('grande', { capacityKg: 5000, costPerKmExtra: 0.5 })
    const stops = [
      stop('pesante', EAST, { demandKg: 1000 }),
      stop('vicina1', [EAST[0] + 0.01, EAST[1]], { demandKg: 500 }),
      stop('vicina2', [EAST[0] + 0.02, EAST[1]], { demandKg: 500 }),
    ]

    const result = assignStopsToVehicles({
      ...ctx([small, big]),
      stops,
      pinned: { pesante: 'piccolo' },
    })

    expect(planOf(result, 'piccolo').stopIds).toEqual(['pesante'])
  })
})

describe('evaluatePlan', () => {
  it('non fa pagare il costo fisso a un mezzo che resta in cortile', () => {
    const idle = vehicle('v1', { fixedCostPerTrip: 40 })
    const plan = evaluatePlan(idle, [], ctx([idle]))

    expect(plan.distanceM).toBe(0)
    expect(plan.cost.total).toBe(0)
  })

  it('valorizza il giro andata e ritorno più dei soli chilometri di andata', () => {
    const one = vehicle('v1')
    const stops = [stop('s1', EAST)]
    const closed = evaluatePlan(one, stops, ctx([one], true))
    const open = evaluatePlan(one, stops, ctx([one], false))

    expect(closed.distanceM).toBeCloseTo(open.distanceM * 2, 0)
    expect(closed.cost.total).toBeGreaterThan(open.cost.total)
  })
})

describe('assignStopsToVehicles — prova di carico', () => {
  it('ripartisce 100 tappe su 10 mezzi in meno di cinque secondi, senza violare i vincoli', () => {
    const vehicles = Array.from({ length: 10 }, (_, index) =>
      vehicle(`v${index}`, {
        capacityKg: 4000,
        capacityM3: 60,
        // Un €/km diverso per ciascuno: è il caso che costa di più, perché nessun pareggio
        // scorciatoia il confronto.
        costPerKmExtra: 0.05 + index * 0.01,
      }),
    )
    const stops = Array.from({ length: 100 }, (_, index) =>
      stop(`s${index}`, [10.5 + (index % 10) * 0.3, 45.2 + Math.floor(index / 10) * 0.15], {
        demandKg: 200 + (index % 7) * 50,
        demandM3: 2 + (index % 5),
      }),
    )

    const started = performance.now()
    const result = assignStopsToVehicles({ ...ctx(vehicles), stops })
    const elapsedMs = performance.now() - started

    expect(elapsedMs).toBeLessThan(5000)
    expect(result.unassigned).toEqual([])
    for (const plan of result.plans) {
      const carrier = carrierOf(vehicles, plan)
      expect(plan.loadKg).toBeLessThanOrEqual(carrier.capacityKg)
      expect(plan.loadM3).toBeLessThanOrEqual(carrier.capacityM3)
    }
    // Nessuna tappa persa e nessuna assegnata due volte: è la proprietà che un'euristica può
    // rompere senza che nessun vincolo se ne accorga.
    const placed = result.plans.flatMap((plan) => plan.stopIds)
    expect(new Set(placed).size).toBe(100)
  })
})
