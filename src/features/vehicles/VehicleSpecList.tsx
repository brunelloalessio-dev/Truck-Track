import { FUEL_LABELS, POWERTRAIN_LABELS, vehicleType } from '@/entities/vehicleTypes'
import { num } from '@/lib/format'
import type { Vehicle } from '@/entities/types'

interface Row {
  label: string
  value: string
}

/** Etichetta leggibile del profilo che il servizio di calcolo itinerario usa per questo mezzo. */
const ROUTING_PROFILE_LABELS: Record<'driving-car' | 'driving-hgv', string> = {
  'driving-hgv': 'Mezzo pesante (driving-hgv)',
  'driving-car': 'Veicolo leggero (driving-car)',
}

export interface VehicleSpecListProps {
  vehicle: Vehicle
  /** Il nome di chi guida, risolto dalla rubrica: vedi `VehicleCard`. */
  driverName?: string
  /** Il nome della sede base, risolto dal chiamante: vedi `VehicleDetailPage`. */
  depotName?: string
  /**
   * Il mezzo è di un garage personale.
   *
   * **La scheda nasconde ciò che il form non ha mai chiesto.** Un mezzo personale nasce con massa,
   * assi, portata e volume presi dai valori predefiniti della tipologia, e il form quei campi non
   * li mostra affatto: stamparli qui vorrebbe dire presentare come dati del mezzo dei numeri che
   * nessuno ha confermato — il «numero plausibile che nessuno andrebbe a controllare» che il resto
   * del blocco evita ovunque. I due costi di missione valgono zero **e sono spenti** da
   * `activeCostItems`: mostrarli direbbe che questo mezzo ha un autista pagato niente.
   */
  personal?: boolean
}

export function VehicleSpecList({
  vehicle,
  driverName,
  depotName,
  personal,
}: VehicleSpecListProps) {
  const type = vehicleType(vehicle.typeId)

  // La riga dei bancali compare **solo se il mezzo li dichiara**: un «—» al suo posto direbbe
  // «zero posti» a chi legge in fretta, e su un mezzo che i bancali non li conta è una risposta
  // sbagliata a una domanda che nessuno ha fatto — [D24].
  const palletRow: Row[] =
    vehicle.capacityPallets === undefined
      ? []
      : [{ label: 'Bancali', value: `${num(vehicle.capacityPallets)} posti` }]

  // Stesso principio dei bancali: telaio e peso a vuoto sono facoltativi, e un «—» al posto di un
  // dato mai dichiarato sarebbe un'informazione falsa e non un'assenza onesta.
  const chassisRow: Row[] =
    vehicle.chassisNumber === undefined || vehicle.chassisNumber === ''
      ? []
      : [{ label: 'Telaio', value: vehicle.chassisNumber }]
  const emptyWeightRow: Row[] =
    vehicle.emptyWeightKg === undefined
      ? []
      : [{ label: 'Peso a vuoto', value: `${num(vehicle.emptyWeightKg)} kg` }]

  /*
   * **Le righe dei consumi seguono la motorizzazione.** Mostrare «km/l» su un mezzo elettrico, o
   * un serbatoio su chi non ce l'ha, sarebbe un numero vero al posto sbagliato: chi legge una
   * scheda tecnica si fida di quello che c'è scritto. Il plug-in le vuole tutte, ed è l'unico.
   */
  const burnsFuel = vehicle.powertrain !== 'electric'
  const takesCharge = vehicle.powertrain === 'electric' || vehicle.powertrain === 'plugin_hybrid'

  /*
   * **I due consumi misurati compaiono solo dove sono stati misurati**, con lo stesso criterio dei
   * bancali: assente vuol dire «non l'ho ancora rilevato», e un «—» al suo posto verrebbe letto
   * come un consumo pari a zero. Quando ci sono, sono loro a entrare nei costi — la scelta si fa in
   * `energyUse` di `src/services/costs.ts` — quindi la riga sta **accanto** al dichiarato e non
   * altrove: le due si leggono confrontandole.
   */
  const actualFuelRow: Row[] =
    vehicle.actualConsumptionKmPerL === undefined
      ? []
      : [{ label: 'Consumo reale', value: `${num(vehicle.actualConsumptionKmPerL, 1)} km/l` }]
  const actualElectricRow: Row[] =
    vehicle.actualConsumptionKwhPer100Km === undefined
      ? []
      : [
          {
            label: 'Consumo elettrico reale',
            value: `${num(vehicle.actualConsumptionKwhPer100Km, 1)} kWh/100 km`,
          },
        ]
  const batteryRow: Row[] =
    vehicle.batteryCapacityKwh === undefined
      ? []
      : [{ label: 'Batteria', value: `${num(vehicle.batteryCapacityKwh, 1)} kWh` }]

  const energyRows: Row[] = [
    ...(burnsFuel
      ? [
          { label: 'Carburante', value: FUEL_LABELS[vehicle.fuelType] },
          { label: 'Consumo termico', value: `${num(vehicle.consumptionKmPerL, 1)} km/l` },
          ...actualFuelRow,
          { label: 'Serbatoio', value: `${num(vehicle.tankLiters)} l` },
          {
            label: 'Autonomia a carburante',
            /*
             * **Sul consumo che entra davvero nei costi**, cioè il misurato quando c'è. Lasciarla
             * sul dichiarato avrebbe fatto convivere due risposte diverse alla stessa domanda
             * nella stessa scheda: il costo di un viaggio calcolato su un consumo, e i chilometri
             * che quel serbatoio fa calcolati su un altro. Chi ha misurato 8 km/l dove il libretto
             * ne dichiara 10 vuole sapere quanto lontano arriva **davvero**.
             */
            value: `${num(
              vehicle.tankLiters * (vehicle.actualConsumptionKmPerL ?? vehicle.consumptionKmPerL),
            )} km`,
          },
        ]
      : []),
    ...(takesCharge && vehicle.consumptionKwhPer100Km !== undefined
      ? [
          {
            label: 'Consumo elettrico',
            value: `${num(vehicle.consumptionKwhPer100Km, 1)} kWh/100 km`,
          },
        ]
      : []),
    ...(takesCharge ? actualElectricRow : []),
    ...(takesCharge ? batteryRow : []),
    ...(vehicle.powertrain === 'plugin_hybrid' && vehicle.electricRangeKm !== undefined
      ? [{ label: 'Autonomia elettrica', value: `${num(vehicle.electricRangeKm)} km` }]
      : []),
  ]

  const groups: { title: string; rows: Row[] }[] = [
    {
      title: 'Identità',
      rows: [
        { label: 'Tipologia', value: type.label },
        { label: 'Marca e modello', value: `${vehicle.brand} ${vehicle.model}`.trim() || '—' },
        { label: 'Anno', value: vehicle.year ? String(vehicle.year) : '—' },
        { label: 'Targa', value: vehicle.plate || '—' },
        { label: 'Autista', value: driverName || '—' },
        { label: 'Sede base', value: depotName || '—' },
        ...chassisRow,
        { label: 'Chilometri', value: `${num(vehicle.odometerKm)} km` },
      ],
    },
    {
      title: 'Ingombri e pesi',
      rows: [
        { label: 'Lunghezza', value: `${num(vehicle.lengthM, 2)} m` },
        { label: 'Larghezza', value: `${num(vehicle.widthM, 2)} m` },
        { label: 'Altezza', value: `${num(vehicle.heightM, 2)} m` },
        ...(personal
          ? []
          : [
              { label: 'Massa complessiva', value: `${num(vehicle.grossWeightT, 1)} t` },
              ...emptyWeightRow,
              { label: 'Assi', value: String(vehicle.axles) },
              {
                label: 'Merci pericolose',
                value: vehicle.hazmat ? 'Abilitato' : 'Non abilitato',
              },
            ]),
      ],
    },
    {
      title: 'Carico e consumi',
      rows: [
        ...(personal
          ? []
          : [
              { label: 'Portata', value: `${num(vehicle.capacityKg)} kg` },
              { label: 'Volume', value: `${num(vehicle.capacityM3, 1)} m³` },
              ...palletRow,
            ]),
        { label: 'Motorizzazione', value: POWERTRAIN_LABELS[vehicle.powertrain] },
        ...energyRows,
      ],
    },
    {
      title: 'Costi',
      rows: [
        { label: 'Costo extra al km', value: `${num(vehicle.costPerKmExtra, 2)} €/km` },
        ...(personal
          ? []
          : [
              { label: 'Costo fisso per viaggio', value: `${num(vehicle.fixedCostPerTrip, 2)} €` },
              { label: 'Costo autista', value: `${num(vehicle.driverCostPerHour, 2)} €/h` },
            ]),
        { label: 'Profilo di calcolo', value: ROUTING_PROFILE_LABELS[type.routingProfile] },
      ],
    },
  ]

  return (
    <div className="grid gap-4 tablet:grid-cols-2">
      {groups.map((group) => (
        <div key={group.title} className="rounded-xl border border-border bg-surface p-4">
          <p className="text-[13px] uppercase tracking-wide text-subtle font-medium mb-3">
            {group.title}
          </p>
          <dl className="space-y-2">
            {group.rows.map((row) => (
              <div
                key={row.label}
                className="flex items-baseline justify-between gap-3 text-[15px]"
              >
                <dt className="text-muted">{row.label}</dt>
                <dd className="text-fg font-medium tnum text-right">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  )
}
