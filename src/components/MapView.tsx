import { useEffect, useRef } from 'react'
import {
  Map as MlMap,
  Marker,
  NavigationControl,
  ScaleControl,
  type LngLatBoundsLike,
  type MapMouseEvent,
} from 'maplibre-gl'
import { boundsOf, type LngLat } from '@/lib/geo'
import { MAP_PALETTE } from './mapPalette'

const STYLES = {
  dark: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  light: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
} as const

export interface MapMarker {
  id: string
  lng: number
  lat: number
  /** Etichetta mostrata dentro il segnaposto: numero della tappa o icona del deposito. */
  badge: string
  label: string
  kind: 'depot' | 'stop'
}

export interface MapRouteLine {
  id: string
  coordinates: LngLat[]
  /** Percorso stimato in linea d'aria invece che calcolato su strada. */
  dashed?: boolean
  /**
   * Il giro che non si sta guardando, quando un viaggio ne ha più di uno.
   *
   * **Si attenua, non cambia colore.** Con quattro mezzi servirebbero quattro tinte, e
   * [D12](../../docs/work-plan/00-decisioni-tecniche.md) riserva il colore agli stati: qui a
   * distinguere sono il peso del tratto e la lettera dentro il segnaposto. Il tratteggio non si
   * poteva riusare — dice già «stimato», e direbbe due cose insieme.
   */
  muted?: boolean
}

interface MapViewProps {
  theme: 'dark' | 'light'
  markers: MapMarker[]
  routes: MapRouteLine[]
  selectedId?: string | null
  onSelect?: (id: string) => void
  onMapClick?: (lng: number, lat: number) => void
  className?: string
  fitKey?: string
  /** Serve a chi la mostra e la nasconde, per puntarci un `aria-controls`. */
  id?: string
  /**
   * L'unico segnaposto trascinabile, per correggerne la posizione a mano. Un id solo alla volta:
   * il caso d'uso è «correggi *questo* punto», non un editor che trascina più marker insieme.
   */
  draggableMarkerId?: string
  /** Al rilascio del trascinamento, con la posizione letta dal marker stesso e non da un evento. */
  onMarkerDragEnd?: (id: string, lng: number, lat: number) => void
}

const ITALY_CENTER: LngLat = [12.4, 43.0]

export function MapView({
  theme,
  markers,
  routes,
  selectedId,
  onSelect,
  onMapClick,
  className,
  fitKey,
  id,
  draggableMarkerId,
  onMarkerDragEnd,
}: MapViewProps) {
  const container = useRef<HTMLDivElement>(null)
  const map = useRef<MlMap | null>(null)
  const markerRefs = useRef<Marker[]>([])
  const clickHandler = useRef(onMapClick)
  clickHandler.current = onMapClick
  const styleReady = useRef(false)
  /** Tema già applicato allo stile della mappa, per non riscaricarlo quando non è cambiato. */
  const appliedTheme = useRef(theme)
  const drawRoutes = useRef<() => void>(() => {})

  // Inizializzazione: una sola volta per l'intero ciclo di vita del componente.
  useEffect(() => {
    if (!container.current || map.current) return
    const instance = new MlMap({
      container: container.current,
      style: STYLES[theme],
      center: ITALY_CENTER,
      zoom: 5.2,
      attributionControl: { compact: true },
    })
    instance.addControl(new NavigationControl({ showCompass: false }), 'top-right')
    instance.addControl(new ScaleControl({ unit: 'metric' }), 'bottom-left')
    instance.on('click', (event: MapMouseEvent) => {
      clickHandler.current?.(event.lngLat.lng, event.lngLat.lat)
    })
    // `style.load` scatta una volta per ogni stile caricato. `styledata`, invece, viene
    // emesso anche da addSource e addLayer: usarlo per disegnare i percorsi creerebbe una
    // ricorsione che tiene la mappa occupata e le impedisce di caricare le tile.
    // Gli errori della mappa (tile non raggiungibili, stile non valido, WebGL assente)
    // non arrivano da soli in console: senza questo aggancio restano invisibili.
    instance.on('error', (event) => {
      console.error('[mappa]', event.error?.message ?? event.error ?? event)
    })
    instance.on('style.load', () => {
      styleReady.current = true
      drawRoutes.current()
    })
    map.current = instance
    // Solo in sviluppo: dà accesso all'istanza dalla console del browser per diagnosi.
    if (import.meta.env.DEV) Reflect.set(window, '__ttMap', instance)

    // MapLibre calcola la dimensione del canvas una volta sola, alla creazione. Se il
    // contenitore non ha ancora la sua misura definitiva — succede sempre dentro un layout
    // flessibile — il canvas resta piccolo e la mappa non disegna nulla. L'osservatore
    // rimette in bolla le due dimensioni ogni volta che il contenitore cambia.
    const observer = new ResizeObserver(() => instance.resize())
    observer.observe(container.current)

    return () => {
      observer.disconnect()
      instance.remove()
      map.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Cambio tema: MapLibre ricarica lo stile e con esso vanno riapplicati i tracciati.
  useEffect(() => {
    const instance = map.current
    if (!instance) return

    // Al primo giro lo stile è già quello passato al costruttore: richiederlo qui significherebbe
    // scaricare due volte lo stesso file di stile a ogni apertura della mappa.
    if (appliedTheme.current === theme) return
    appliedTheme.current = theme

    styleReady.current = false
    instance.setStyle(STYLES[theme])
  }, [theme])

  // Tracciati dei percorsi
  useEffect(() => {
    const instance = map.current
    if (!instance) return

    const palette = MAP_PALETTE[theme]

    const draw = () => {
      const style = instance.getStyle()
      for (const layer of style?.layers ?? []) {
        if (layer.id.startsWith('tt-route-') && instance.getLayer(layer.id)) {
          instance.removeLayer(layer.id)
        }
      }
      for (const source of Object.keys(style?.sources ?? {})) {
        if (source.startsWith('tt-route-') && instance.getSource(source)) {
          instance.removeSource(source)
        }
      }

      for (const route of routes) {
        if (route.coordinates.length < 2) continue
        const sourceId = `tt-route-${route.id}`
        instance.addSource(sourceId, {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: { type: 'LineString', coordinates: route.coordinates },
          },
        })
        // Il bordo va disegnato per primo: è sotto, ed è ciò che stacca il percorso dalle tile.
        instance.addLayer({
          id: `${sourceId}-casing`,
          type: 'line',
          source: sourceId,
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: {
            'line-color': palette.casing,
            'line-width': route.muted ? 5 : 7.5,
            'line-opacity': route.muted ? 0.5 : 0.95,
          },
        })
        instance.addLayer({
          id: `${sourceId}-line`,
          type: 'line',
          source: sourceId,
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: {
            'line-color': palette.line,
            'line-width': route.muted ? 2.2 : 3.4,
            'line-opacity': route.muted ? 0.45 : 1,
            ...(route.dashed ? { 'line-dasharray': [1.6, 1.4] } : {}),
          },
        })
      }
    }

    // Il riferimento serve a `style.load`: dopo un cambio tema lo stile riparte vuoto e i
    // percorsi vanno ridisegnati con i dati aggiornati, non con quelli catturati prima.
    drawRoutes.current = draw
    if (styleReady.current) draw()
  }, [routes, theme])

  // Segnaposti
  useEffect(() => {
    const instance = map.current
    if (!instance) return

    const palette = MAP_PALETTE[theme]
    for (const marker of markerRefs.current) marker.remove()
    markerRefs.current = []

    for (const item of markers) {
      const element = document.createElement('button')
      element.type = 'button'
      element.title = item.label
      const selected = selectedId === item.id
      const isDepot = item.kind === 'depot'
      // Un'etichetta di due caratteri — «A1» — dentro un cerchio da 26 px non ci sta a 14 px:
      // il corpo scende, il segnaposto resta della stessa misura. Sotto i 12 px non si va.
      const fontPx = isDepot ? 15 : item.badge.length > 1 ? 12 : 14
      element.style.cssText = `
        width:${isDepot ? 30 : 26}px;height:${isDepot ? 30 : 26}px;
        border-radius:${isDepot ? '9px' : '50%'};
        background:${palette.markerBg};color:${palette.markerFg};
        font:600 ${fontPx}px/1 system-ui,sans-serif;
        display:grid;place-items:center;cursor:pointer;
        border:${selected ? 3 : 2}px solid ${palette.markerBorder};
        box-shadow:0 2px 10px rgba(0,0,0,.45);
        transform:scale(${selected ? 1.18 : 1});transition:transform .15s ease;
      `
      element.textContent = item.badge
      element.addEventListener('click', (event) => {
        event.stopPropagation()
        onSelect?.(item.id)
      })

      const draggable = item.id === draggableMarkerId
      const marker = new Marker({ element, draggable })
        .setLngLat([item.lng, item.lat])
        .addTo(instance)
      if (draggable) {
        // La posizione si legge dal marker al rilascio, non dall'evento: è il marker a sapere
        // dove il trascinamento l'ha portato, l'evento di `dragend` non porta coordinate proprie.
        marker.on('dragend', () => {
          const nextPosition = marker.getLngLat()
          onMarkerDragEnd?.(item.id, nextPosition.lng, nextPosition.lat)
        })
      }
      markerRefs.current.push(marker)
    }
  }, [markers, selectedId, onSelect, theme, draggableMarkerId, onMarkerDragEnd])

  // Inquadratura automatica sui contenuti
  useEffect(() => {
    const instance = map.current
    if (!instance) return
    const points: LngLat[] = [
      ...markers.map((m) => [m.lng, m.lat] as LngLat),
      ...routes.flatMap((r) => r.coordinates),
    ]
    const bounds = boundsOf(points)
    if (!bounds) return
    // Rimettere in bolla il canvas prima di inquadrare non duplica l'`ResizeObserver` qui sopra: lo
    // rende **indipendente dall'ordine**. Da quando il pianificatore su schermo stretto alterna i
    // due pannelli, il contenitore passa da nessuna misura alla sua nel momento stesso in cui
    // cambia la chiave di inquadratura, e non è garantito quale delle due notifiche arrivi prima.
    // `resize()` su una mappa già in misura non fa niente.
    instance.resize()
    instance.fitBounds(bounds as LngLatBoundsLike, {
      padding: { top: 70, bottom: 70, left: 70, right: 70 },
      maxZoom: 13,
      duration: 600,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey])

  /*
   * **Il contenitore della mappa non porta la `className` di chi lo usa, e non è un dettaglio.**
   *
   * MapLibre aggiunge di suo la classe `maplibregl-map` a questo elemento — è quella che gli dà
   * `position: relative` e trattiene il canvas. React riscrive l'attributo `class` ogni volta che
   * la prop cambia valore: finché era una costante non succedeva mai, ma dal momento in cui il
   * pianificatore mostra e nasconde la mappa quella stringa cambia, la classe di MapLibre viene
   * cancellata e **il canvas esce dal proprio riquadro** e si disegna in cima alla pagina, sopra
   * l'intestazione. Misurato: canvas a 0,0 largo 375 con il contenitore a y=282.
   *
   * Con due elementi il problema non si pone più per nessun chiamante: fuori le classi di chi
   * impagina, dentro una stringa che non cambia mai.
   */
  return (
    <div id={id} className={className}>
      <div ref={container} className="h-full w-full" />
    </div>
  )
}
