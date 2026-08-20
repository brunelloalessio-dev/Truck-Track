import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { EmptyState, useConfirm } from '@/components/ui'
import { MapView, type MapMarker, type MapRouteLine } from '@/components/MapView'
import { cn } from '@/lib/cn'
import { PageContainer } from '@/app/layout/PageContainer'
import { useOrsApiKey, usePlaces, useSettings } from '@/app/data'
import { apiKeyForRequests } from '@/services/apiKey'
import { stopRepo, tripRepo } from '@/db/repositories'
import { reportFailure } from '@/app/errors'
import { reverseGeocode } from '@/services/geocoding'
import { selectableOptions } from '@/lib/archivable'
import { AssignmentDialog } from '@/features/assignment/AssignmentDialog'
import { VehicleComparisonDialog } from './VehicleComparisonDialog'
import { sumServiceMinutes } from '@/services/vehicleCosts'
import { StopGroupList } from './StopGroupList'
import { StopSearchBox } from './StopSearchBox'
import { TripPlannerHeader } from './TripPlannerHeader'
import { PANE_IDS, TripPlannerPaneSwitch, type PlannerPane } from './TripPlannerPaneSwitch'
import { TripPlannerToolbar } from './TripPlannerToolbar'
import { TripSummaryPanel } from './TripSummaryPanel'
import { useTripPlanner } from './useTripPlanner'
import { vehicleLetter } from './vehicleLetter'
import { toast } from 'sonner'

const ADD_STOP_FAILED = 'Non è stato possibile aggiungere la tappa.'

export function TripPlannerPage() {
  const { tripId } = useParams()
  const navigate = useNavigate()
  const settings = useSettings()
  const apiKey = useOrsApiKey()
  const planner = useTripPlanner(tripId)
  const places = usePlaces(planner.trip?.companyId)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [assigning, setAssigning] = useState(false)
  const [comparing, setComparing] = useState(false)
  /*
   * Quale pannello si guarda quando ce ne sta uno solo, cioè sotto `desktop`. Sopra quella soglia
   * questo valore non cambia niente: i due pannelli sono affiancati e le linguette non ci sono.
   */
  const [pane, setPane] = useState<PlannerPane>('stops')
  const confirm = useConfirm()

  const { trip, stops, depot, vehicles, parts, cost, personal } = planner

  /** Le tappe che nessun mezzo porta: quelle mai assegnate e quelle rimaste su un mezzo uscito. */
  const loose = useMemo(
    () => [...planner.unassignedStops, ...planner.orphanStops],
    [planner.unassignedStops, planner.orphanStops],
  )

  /**
   * Il mezzo di cui si sta guardando il giro, ricavato dalla tappa selezionata.
   *
   * Non è uno stato in più: selezionare una tappa **è** dire quale giro interessa, e tenere due
   * selezioni separate significherebbe poterle mettere in contraddizione.
   */
  const focusedVehicleId = useMemo(() => {
    if (!selectedId) return null
    return (
      parts.find((part) => part.stops.some((stop) => stop.id === selectedId))?.vehicle.id ?? null
    )
  }, [selectedId, parts])

  const markers = useMemo<MapMarker[]>(() => {
    const items: MapMarker[] = []
    if (depot) {
      items.push({
        id: depot.id,
        lng: depot.lng,
        lat: depot.lat,
        badge: '⌂',
        label: depot.name,
        kind: 'depot',
      })
    }
    // Con più mezzi il segnaposto porta la lettera del mezzo davanti al numero della tappa — «A1»,
    // «B2» — che è il modo in cui due giri si distinguono senza inventare due colori (D12).
    const lettered = parts.length > 1
    parts.forEach((part, partIndex) => {
      part.stops.forEach((stop, index) => {
        items.push({
          id: stop.id,
          lng: stop.lng,
          lat: stop.lat,
          badge: lettered ? `${vehicleLetter(partIndex)}${index + 1}` : String(index + 1),
          label: lettered ? `${part.vehicle.name} · ${stop.label}` : stop.label,
          kind: 'stop',
        })
      })
    })
    loose.forEach((stop, index) => {
      items.push({
        id: stop.id,
        lng: stop.lng,
        lat: stop.lat,
        badge: String(index + 1),
        label: parts.length > 0 ? `Senza mezzo · ${stop.label}` : stop.label,
        kind: 'stop',
      })
    })
    return items
  }, [depot, parts, loose])

  const routeLines = useMemo<MapRouteLine[]>(
    () =>
      parts
        .filter((part) => part.route && part.route.geometry.length >= 2)
        .map((part) => ({
          id: part.route?.id ?? part.vehicle.id,
          coordinates: part.route?.geometry ?? [],
          dashed: part.route?.provider === 'estimate',
          // Il giro che non si sta guardando si attenua invece di cambiare tinta: è peso, non
          // colore. Senza nessuna tappa selezionata sono tutti a piena forza.
          muted: focusedVehicleId !== null && part.vehicle.id !== focusedVehicleId,
        })),
    [parts, focusedVehicleId],
  )

  /** I mezzi fra cui la ripartizione può scegliere: gli attivi, più quelli già sul viaggio. */
  const selectableVehicles = useMemo(
    () => selectableOptions(vehicles, trip?.vehicleIds),
    [vehicles, trip?.vehicleIds],
  )

  const addStop = async (item: {
    label: string
    address: string
    lng: number
    lat: number
    placeId?: string
  }) => {
    if (!trip) return
    await stopRepo.create({
      tripId: trip.id,
      seq: stops.length,
      label: item.label,
      address: item.address,
      lng: item.lng,
      lat: item.lat,
      placeId: item.placeId,
      demandKg: 0,
      demandM3: 0,
      serviceMinutes: 20,
    })
  }

  const addFromMap = async (lng: number, lat: number) => {
    const found = await reverseGeocode(lng, lat, apiKeyForRequests(apiKey))
    await addStop({
      label: found?.label || 'Tappa sulla mappa',
      address: found?.address || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      lng,
      lat,
    })
  }

  /**
   * `tripRepo.duplicate` era scritta, collaudata e **irraggiungibile**: mancava il pulsante. Le
   * consegne ricorrenti sono la norma, quindi ricopiare a mano dieci tappe era l'alternativa.
   */
  const duplicate = async () => {
    if (!trip) return
    const copy = await tripRepo.duplicate(trip.id)
    if (!copy) return
    // Il messaggio dice ciò che succede davvero, e non di più: il **mezzo del viaggio resta**
    // quello di partenza — un giro che si ripete di solito lo fa con lo stesso camion — mentre
    // ad azzerarsi è l'assegnazione delle singole tappe, che è il risultato di una ripartizione
    // e va rifatta. Verificato nell'archivio, non dedotto.
    toast.success(`"${copy.name}" creato come bozza, con le stesse tappe.`)
    navigate(`/trips/${copy.id}`)
  }

  const remove = async () => {
    if (!trip) return
    const confirmed = await confirm({
      title: `Eliminare il viaggio "${trip.name}"?`,
      description: "Verranno eliminate anche le sue tappe e l'itinerario calcolato.",
      confirmLabel: 'Elimina viaggio',
      tone: 'danger',
    })
    if (!confirmed) return
    try {
      await tripRepo.remove(trip.id)
      toast.success(`"${trip.name}" eliminato.`)
      navigate('/trips')
    } catch {
      toast.error('Non è stato possibile eliminare il viaggio.')
    }
  }

  if (trip === undefined) return <div className="h-full" />

  if (!trip) {
    return (
      <PageContainer>
        <EmptyState title="Viaggio non trovato" description="Potrebbe essere stato eliminato." />
      </PageContainer>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <TripPlannerHeader
        trip={trip}
        vehicles={vehicles}
        selectedVehicleId={trip.vehicleIds[0]}
        onVehicleChange={(id) =>
          void planner
            .setVehicle(id)
            .catch(reportFailure('Non è stato possibile cambiare il mezzo del viaggio.'))
        }
        onOpenAssignment={() => setAssigning(true)}
        personal={personal}
        onCompare={() => setComparing(true)}
        onDuplicate={() =>
          void duplicate().catch(reportFailure('Non è stato possibile duplicare il viaggio.'))
        }
        onDelete={() => void remove()}
      />

      <TripPlannerPaneSwitch pane={pane} stopCount={stops.length} onChange={setPane} />

      <div className="flex-1 flex min-h-0">
        <div
          id={PANE_IDS.stops}
          className={cn(
            'w-full desktop:w-[380px] shrink-0 desktop:border-r border-border bg-surface flex-col min-h-0',
            pane === 'stops' ? 'flex' : 'hidden desktop:flex',
          )}
        >
          <div className="p-3">
            <StopSearchBox
              apiKey={apiKeyForRequests(apiKey)}
              places={places}
              onPick={(item) => void addStop(item).catch(reportFailure(ADD_STOP_FAILED))}
            />
          </div>

          <div className="flex-1 overflow-y-auto px-3 pb-2 min-h-0">
            <StopGroupList
              tripId={trip.id}
              allStops={stops}
              parts={parts}
              loose={loose}
              check={planner.check}
              selectedId={selectedId}
              onSelect={setSelectedId}
              personal={personal}
            />
          </div>

          <TripPlannerToolbar
            stopCount={stops.length}
            vehicleCount={parts.length}
            calculating={planner.calculating}
            isStale={planner.isStale}
            savedMeters={planner.savedMeters}
            onOptimize={() =>
              void planner
                .optimize()
                .catch(reportFailure('Non è stato possibile riordinare le tappe.'))
            }
            onCalculate={() => void planner.calculate()}
          />

          {planner.error && <p className="px-3 pb-2 text-[13px] text-danger">{planner.error}</p>}

          <TripSummaryPanel
            cost={cost}
            parts={parts}
            isStale={planner.isStale}
            startTimeMinutes={trip.startTimeMinutes}
            focusedVehicleId={focusedVehicleId}
            personal={personal}
            people={trip.people}
          />
        </div>

        {/* La mappa non si smonta passando all'elenco: si nasconde. Ricrearla costerebbe
            l'istanza di MapLibre e l'inquadratura, e `MapView` ha già un `ResizeObserver` che la
            rimette in bolla quando il contenitore torna ad avere una misura. */}
        <MapView
          id={PANE_IDS.map}
          className={cn('flex-1 min-w-0', pane === 'map' ? 'block' : 'hidden desktop:block')}
          theme={settings.theme}
          markers={markers}
          routes={routeLines}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onMapClick={(lng, lat) => void addFromMap(lng, lat).catch(reportFailure(ADD_STOP_FAILED))}
          // Il pannello attivo entra nella chiave: tornando sulla mappa da schermo stretto il
          // contenitore ha appena cambiato misura, e l'inquadratura va rifatta su quella nuova.
          fitKey={`${trip.id}-${pane}-${stops.length}-${routeLines.map((line) => line.id).join('-')}`}
        />
      </div>

      {/* Resta montato da chiuso: è così che alla chiusura il focus torna sul pulsante che
          l'aveva aperta, e che la bozza non si ricostruisce a ogni notifica di Dexie. */}
      <AssignmentDialog
        open={assigning}
        onClose={() => setAssigning(false)}
        trip={trip}
        stops={stops}
        vehicles={selectableVehicles}
        depot={depot}
        rates={planner.rates}
        fuelPrices={planner.fuelPrices}
      />

      {/*
        Il confronto riceve **l'itinerario già calcolato** e non ne chiede uno proprio: la distanza
        non cambia da mezzo a mezzo, e un garage contiene solo tipologie con lo stesso profilo
        stradale. Chiamare il servizio di percorso per ciascun mezzo brucerebbe la quota N volte per
        N risposte identiche — la chiave di cache contiene gli ingombri anche quando non vengono
        spediti. Resta montato da chiuso come la ripartizione, e per lo stesso motivo.
      */}
      <VehicleComparisonDialog
        open={comparing}
        onClose={() => setComparing(false)}
        vehicles={selectableVehicles}
        rates={planner.rates}
        fuelPrices={planner.fuelPrices}
        activeItems={planner.activeItems}
        date={trip.date}
        distanceM={cost.distanceM}
        durationS={cost.durationS}
        serviceMinutes={sumServiceMinutes(stops)}
        people={trip.people}
        currentVehicleId={trip.vehicleIds[0]}
        estimated={parts.some((part) => part.route?.provider === 'estimate')}
      />
    </div>
  )
}
