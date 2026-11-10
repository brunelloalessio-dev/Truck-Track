import { useMemo, useState } from 'react'
import {
  useActiveCostItems,
  useCarrierRateCards,
  useCarriers,
  useCompanySettings,
  useDepots,
  useFuelPrices,
  usePlaces,
  useRoutes,
  useVehicles,
} from '@/app/data'
import { placeRepo, stopRepo } from '@/db/repositories'
import { reportFailure } from '@/app/errors'
import { selectableOptions } from '@/lib/archivable'
import { parseDecimal } from '@/lib/number'
import { canonicalRegion } from '@/entities/carrierRegions'
import { compareCarrierWithOwn } from '@/services/carrierComparison'
import { defaultCarrierLeg } from '@/services/carrierTrip'
import type { Stop, Trip } from '@/entities/types'

/**
 * Lo stato del confronto con il vettore per una tappa, e il suo risultato — Step 19.
 *
 * **Si monta solo a dialogo aperto** (vedi `CarrierComparisonBody`), così ogni apertura riparte dai
 * valori della tappa senza un effetto che li rimetta a posto. Chilometri e ore **non sono stato
 * finché l'utente non li tocca**: finché non li scrive, valgono quelli di `defaultCarrierLeg` e
 * seguono il mezzo scelto; appena li scrive, sono suoi.
 *
 * La regione scelta a mano **si salva**: sulla tappa, e sul luogo di rubrica se ne è privo, così la
 * prossima volta il luogo la porta già. Un luogo senza regione non dà mai una tariffa inventata.
 */
export function useCarrierComparison(stop: Stop, trip: Trip) {
  const companyId = trip.companyId
  const rates = useCompanySettings(companyId)
  const fuelPrices = useFuelPrices(companyId)
  const activeItems = useActiveCostItems(companyId)
  const allVehicles = useVehicles(companyId, { includeArchived: true })
  const carriers = useCarriers(companyId)
  const depots = useDepots(companyId, { includeArchived: true })
  const routes = useRoutes(trip.id)
  const places = usePlaces(companyId, { includeArchived: true })

  const vehicles = useMemo(
    () => selectableOptions(allVehicles, trip.vehicleIds),
    [allVehicles, trip.vehicleIds],
  )
  const place = places.find((item) => item.id === stop.placeId)

  const [carrierChoice, setCarrierChoice] = useState<string | undefined>()
  // Un vettore archiviato da «Vettori e listino» a confronto aperto non è più una scelta.
  const carrierId = carriers.some((item) => item.id === carrierChoice)
    ? carrierChoice
    : carriers[0]?.id
  const rateCards = useCarrierRateCards(carrierId)

  const [weightText, setWeightText] = useState(stop.demandKg > 0 ? String(stop.demandKg) : '')
  const [cashOnDelivery, setCashOnDelivery] = useState(false)
  const [vehicleChoice, setVehicleChoice] = useState<string | undefined>()
  const [kmText, setKmText] = useState<string | null>(null)
  const [hoursText, setHoursText] = useState<string | null>(null)
  const [tollText, setTollText] = useState('')
  const [regionChoice, setRegionChoice] = useState<string | undefined>(
    canonicalRegion(stop.region) ?? canonicalRegion(place?.region),
  )

  const vehicleId = vehicleChoice ?? trip.vehicleIds[0] ?? vehicles[0]?.id
  const vehicle = vehicles.find((item) => item.id === vehicleId)
  const depot = depots.find((item) => item.id === trip.depotId)

  const leg = defaultCarrierLeg({
    depot,
    stop,
    returnToDepot: trip.returnToDepot,
    routes,
    vehicle,
  })

  const kmValue =
    kmText ?? (leg ? String(Math.round(leg.distanceM / 100) / 10).replace('.', ',') : '')
  const hoursValue =
    hoursText ??
    (leg ? String(Math.round((leg.durationS / 3600) * 100) / 100).replace('.', ',') : '')
  // I negativi non hanno senso: un costo negativo darebbe un «più economico» falso.
  const nonNegative = (raw: string) => {
    const parsed = parseDecimal(raw)
    return parsed === null ? null : Math.max(0, parsed)
  }
  const kmNumber = nonNegative(kmValue)
  const hoursNumber = nonNegative(hoursValue)
  const tollNumber = nonNegative(tollText)

  /**
   * Un'origine sola per chilometri e ore: se ne ha toccato uno, è «inserito» quello. Le due cose
   * non si mescolano in una dicitura, perché un utente che ha corretto i chilometri e non le ore
   * ha comunque in mano un numero in parte suo.
   */
  const legSource: 'route' | 'estimated' | 'entered' | 'missing' =
    kmText !== null || hoursText !== null ? 'entered' : (leg?.source ?? 'missing')

  const comparison = compareCarrierWithOwn({
    rateCards: rateCards ?? [],
    region: regionChoice,
    weightKg: nonNegative(weightText) ?? 0,
    cashOnDelivery,
    date: trip.date,
    vehicle,
    rates,
    fuelPrices,
    activeItems,
    distanceM: (kmNumber ?? 0) * 1000,
    durationS: (hoursNumber ?? 0) * 3600,
    serviceMinutes: stop.serviceMinutes,
    tollEntered: tollNumber ?? undefined,
  })

  /** Sceglie la regione a mano e la salva: sulla tappa, e sul luogo se ne è privo. */
  const chooseRegion = (region: string | undefined) => {
    setRegionChoice(region)
    // `undefined` esplicito: è l'unico modo in cui `update` cancella un campo.
    void stopRepo
      .update(stop.id, { region })
      .catch(reportFailure('Non è stato possibile salvare la regione.'))
    if (place && region !== undefined && canonicalRegion(place.region) === undefined) {
      void placeRepo
        .update(place.id, { region })
        .catch(reportFailure('Non è stato possibile salvare la regione del luogo.'))
    }
  }

  return {
    carriers,
    carrierId,
    setCarrierChoice,
    rateCardsLoaded: rateCards !== undefined,
    vehicles,
    vehicleId,
    setVehicleChoice,
    weightText,
    setWeightText,
    cashOnDelivery,
    setCashOnDelivery,
    kmValue,
    setKmText,
    hoursValue,
    setHoursText,
    tollText,
    setTollText,
    regionChoice,
    chooseRegion,
    legSource,
    comparison,
    serviceMinutes: stop.serviceMinutes,
  }
}
