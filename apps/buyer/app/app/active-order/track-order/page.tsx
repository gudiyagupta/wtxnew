'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  XAxis,
  YAxis
} from 'recharts'
import styles from './page.module.css'

type Tracker = {
  id: string
  displayId: string
  temperature: number
  humidity: number
  battery: number
}

type TrackPoint = { lat: number; lng: number }

const trackers: Tracker[] = [
  {
    id: 'UDIDJ38344-1',
    displayId: 'UDIDJ38344',
    temperature: 32,
    humidity: 65.03,
    battery: 100
  },
  {
    id: 'UDIDJ38344-2',
    displayId: 'UDIDJ38344',
    temperature: 32,
    humidity: 65.03,
    battery: 100
  },
  {
    id: 'UDIDJ38344-3',
    displayId: 'UDIDJ38344',
    temperature: 32,
    humidity: 65.03,
    battery: 100
  }
]

const trackerSeries: Record<string, number[]> = {
  'UDIDJ38344-1': [27.5, 28.0, 29.5, 28.7, 28.4],
  'UDIDJ38344-2': [27.5, 28.0, 29.5, 28.7, 28.4],
  'UDIDJ38344-3': [27.5, 28.0, 29.5, 28.7, 28.4]
}

const timeLabels = ['14:00', '15:00', '16:00', '17:00', '18:00']

const mapPath: TrackPoint[] = [
  { lat: 54.716, lng: 25.173 }, // A (west)
  { lat: 54.709, lng: 25.205 },
  { lat: 54.7, lng: 25.23 },
  { lat: 54.694, lng: 25.257 },
  { lat: 54.691, lng: 25.28 }, // city center
  { lat: 54.69, lng: 25.302 },
  { lat: 54.689, lng: 25.325 },
  { lat: 54.687, lng: 25.348 } // B (east)
]

const mapLatLngs = mapPath.map(({ lat, lng }) => [lat, lng] as [number, number])

const vehicleIconUrl =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    `<svg width="32" height="20" viewBox="0 0 32 20" xmlns="http://www.w3.org/2000/svg"><rect x="1.5" y="6" width="29" height="9" rx="3" fill="#0D63F3"/><rect x="6" y="2" width="20" height="7" rx="2" fill="#1E7BFF"/><circle cx="8" cy="16" r="3" fill="#1B1F3B"/><circle cx="24" cy="16" r="3" fill="#1B1F3B"/><circle cx="8" cy="16" r="1.4" fill="#D7D9E0"/><circle cx="24" cy="16" r="1.4" fill="#D7D9E0"/></svg>`
  )

export default function TrackOrderPage() {
  const [selectedTrackerId, setSelectedTrackerId] = useState<string>(
    trackers[1].id
  )
  const [isMoving, setIsMoving] = useState(false)
  const mapInstanceRef = useRef<any>(null)
  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const vehicleMarkerRef = useRef<any>(null)
  const moveIntervalRef = useRef<number | null>(null)
  const routeIndexRef = useRef(0)

  const chartData = useMemo(() => {
    const values =
      trackerSeries[selectedTrackerId] || trackerSeries[trackers[0].id]
    const temps = values.slice(0, timeLabels.length)
    const data = timeLabels.map((time, idx) => ({
      time,
      temp: temps[idx] ?? temps[temps.length - 1]
    }))
    return { data, temps }
  }, [selectedTrackerId])

  const maxTemp = useMemo(
    () => Math.max(...chartData.temps),
    [chartData]
  )
  const minTemp = useMemo(
    () => Math.min(...chartData.temps),
    [chartData]
  )
  const vehicleIcon = useMemo(() => {
    if (typeof window === 'undefined') return null
    const L = (window as any).L
    return L?.icon
      ? L.icon({
          iconUrl: 'https://cdn-icons-png.flaticon.com/512/744/744465.png',
          iconSize: [40, 40],
          iconAnchor: [30, 20]
        })
      : null
  }, [])

  const loadLeaflet = useCallback(async () => {
    if (typeof window === 'undefined') return null
    if ((window as any).L) return (window as any).L

    await new Promise<void>(resolve => {
      const existingLink = document.querySelector('link[data-leaflet]')
      if (!existingLink) {
        const link = document.createElement('link')
        link.rel = 'stylesheet'
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
        link.setAttribute('data-leaflet', 'true')
        document.head.appendChild(link)
      }

      const script = document.createElement('script')
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
      script.async = true
      script.onload = () => resolve()
      document.body.appendChild(script)
    })

    return (window as any).L
  }, [])

  const setVehiclePosition = useCallback((lat: number, lng: number) => {
    vehicleMarkerRef.current?.setLatLng([lat, lng])
  }, [])

  const stopMoving = useCallback(() => {
    if (moveIntervalRef.current !== null) {
      window.clearInterval(moveIntervalRef.current)
      moveIntervalRef.current = null
    }
    setIsMoving(false)
  }, [])

  const startMoving = useCallback(() => {
    if (moveIntervalRef.current !== null) return
    moveIntervalRef.current = window.setInterval(() => {
      routeIndexRef.current = (routeIndexRef.current + 1) % mapLatLngs.length
      const [lat, lng] = mapLatLngs[routeIndexRef.current]
      setVehiclePosition(lat, lng)
    }, 1000)
    setIsMoving(true)
  }, [setVehiclePosition])

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return

    let isMounted = true

    loadLeaflet().then(L => {
      if (!L || !isMounted || !mapContainerRef.current) return

      const map = L.map(mapContainerRef.current, {
        zoomControl: false
      })
      mapInstanceRef.current = map

      L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
        {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap &copy; CARTO'
        }
      ).addTo(map)

      const routeLine = L.polyline(mapLatLngs, {
        color: '#111',
        weight: 4,
        opacity: 0.9
      }).addTo(map)

      map.fitBounds(routeLine.getBounds(), { padding: [30, 30] })

      L.circleMarker(mapLatLngs[0], {
        radius: 5,
        color: '#111',
        fillColor: '#111',
        fillOpacity: 1
      })
        .addTo(map)
        .bindPopup('Point A')

      L.circleMarker(mapLatLngs[mapLatLngs.length - 1], {
        radius: 5,
        color: '#111',
        fillColor: '#111',
        fillOpacity: 1
      })
        .addTo(map)
        .bindPopup('Point B')

      const marker = L.marker(mapLatLngs[0], {
        icon: vehicleIcon || undefined
      }).addTo(map)
      vehicleMarkerRef.current = marker
    })

    return () => {
      isMounted = false
      stopMoving()
      if (mapInstanceRef.current) {
        try {
          ;(mapInstanceRef.current as any).remove()
        } catch (error) {
          // Map already removed or error during cleanup
          console.warn('Error removing map:', error)
        }
        mapInstanceRef.current = null
      }
      vehicleMarkerRef.current = null
    }
  }, [loadLeaflet, stopMoving, vehicleIcon])

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <Link href='/app/active-order' className={styles.backLink}>
          Back to Order Page
        </Link>
      </div>

      <div className={styles.topGrid}>
        <div className={`${styles.card} ${styles.mapCard}`}>
          <div className={styles.mapContainer}>
            <div ref={mapContainerRef} className={styles.map} />
          </div>

          <div className={styles.alertRow}>
              <span className={styles.alertLabel}>Set Alert</span>
              <div className={styles.alertPill}>
                <span className={styles.alertValue}>28.91°C</span>
                <span className={styles.alertDivider} />
                <span className={styles.alertValue}>24.91°C</span>
              </div>
          </div>
        </div>

        <div className={`${styles.card} ${styles.monitorCard}`}>
          <div className={styles.monitorHeader + ' p-3'}>
            <div className={styles.monitorTitle}>Temperature Monitor</div>
            <div className={styles.monitorTimestamp}>11/11/2025 | 19:02</div>
          </div>

          <div className={styles.trackerList}>
            {trackers.map((tracker, idx) => {
              const isActive = selectedTrackerId === tracker.id
              return (
                <label
                  key={`${tracker.id}-${idx}`}
                  className={`${styles.trackerRow} ${
                    selectedTrackerId === tracker.id
                      ? styles.trackerRowActive
                      : ''
                  }`}
                >
                  <input
                    type='radio'
                    name='tracker'
                    checked={selectedTrackerId === tracker.id}
                    onChange={() => setSelectedTrackerId(tracker.id)}
                  />
                  <span className={styles.trackerId}>{tracker.displayId}</span>
                  <span className={styles.trackerTemp}>
                    {tracker.temperature} °C
                  </span>
                  <span className={styles.trackerHum}>{tracker.humidity}%</span>
                  <span className={styles.trackerBattery}>
                    {tracker.battery}% Battery
                  </span>
                </label>
              )
            })}
          </div>

          <div className={styles.chartSection}>
            <ResponsiveContainer width='100%' height={220}>
              <AreaChart
                data={chartData.data}
                margin={{ top: 8, right: 16, bottom: 8, left: 4 }}
              >
                <defs>
                  <linearGradient id='tempAreaGradient' x1='0' y1='0' x2='0' y2='1'>
                    <stop offset='0%' stopColor='rgba(230,230,230,1)' />
                    <stop offset='100%' stopColor='rgba(255,255,255,0)' />
                  </linearGradient>
                  <linearGradient id='tempLineGradient' x1='0' y1='1' x2='1' y2='0'>
                    <stop offset='32.44%' stopColor='#369AFD' />
                    <stop offset='90.75%' stopColor='#FA9E70' />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey='time'
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#555', fontSize: 12 }}
                  interval={0}
                  padding={{ left: 0, right: 0 }}
                  tickMargin={8}
                  height={30}
                  minTickGap={0}
                />
                <YAxis
                  domain={[20, 30]}
                  ticks={[20, 22, 24, 28, 30]}
                  tickFormatter={(value: number | string) => `${value}°`}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#555', fontSize: 12, textAnchor: 'end', dx: -4 }}
                  width={38}
                  tickMargin={8}
                  orientation='left'
                  type='number'
                  allowDecimals={false}
                  reversed={false}
                  interval={0}
                />
                <Area
                  type='monotone'
                  dataKey='temp'
                  stroke='url(#tempLineGradient)'
                  fill='url(#tempAreaGradient)'
                  strokeWidth={2}
                  dot={false}
                  activeDot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {/* <TempChart/> */}

          <div className={styles.statsRow}>
            <div className={styles.statItem}>
              <div className={styles.statLabel}>Cargo alert</div>
              <div className={styles.statValue}>0</div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statLabel}>Maximum</div>
              <div className={styles.statValue}>{maxTemp.toFixed(2)} °C</div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statLabel}>Minimum</div>
              <div className={styles.statValue}>{minTemp.toFixed(2)} °C</div>
            </div>
          </div>
        </div>
      </div>

      <div className={`${styles.card} ${styles.tableCard}`}>
        <div className={styles.tableHeader}>
          <span>Box</span>
          <span>Tracker Info</span>
          <span>Temperate &amp; Humidity</span>
          <span>Last Update</span>
          <span>Cargo Alert</span>
        </div>
        {['CARGO93839-01', 'CARGO93839-02', 'CARGO93839-03'].map((box, idx) => (
          <div key={box} className={styles.tableRow}>
            <span className={styles.boxId}>{box}</span>
            <span className={styles.trackerInfo}>TM382933839{23844 + idx}</span>
            <span className={styles.tempInfo}>
              <svg className={styles.tempIcon} width="14" height="10" viewBox="0 0 14 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1 5C1 5 2.5 3 4.5 3C6.5 3 7.5 5 9.5 5C11.5 5 13 3 13 3" stroke="#4b5563" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M1 7C1 7 2.5 5 4.5 5C6.5 5 7.5 7 9.5 7C11.5 7 13 5 13 5" stroke="#4b5563" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <span>32 °C</span>
              <svg className={styles.humidityIcon} width="12" height="14" viewBox="0 0 12 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M6 1C6 1 8 3.5 8 6C8 7.65685 6.65685 9 5 9C3.34315 9 2 7.65685 2 6C2 3.5 4 1 6 1Z" stroke="#4b5563" strokeWidth="1.2" fill="#4b5563" fillOpacity="0.3"/>
                <path d="M6 9V13" stroke="#4b5563" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
              <span>65.03%</span>
            </span>
            <span className={styles.timeInfo}>9:30:32 PM 29 Jan 3023</span>
            <span className={styles.statusCell}>
              <span className={styles.alertText}>No</span>
              <span className={styles.statusBadge}>Active</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
