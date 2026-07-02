'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  XAxis,
  YAxis
} from 'recharts'
import moment from 'moment'
import Cookies from 'js-cookie'
import { socket } from 'apps/seller/utils/socket'
import { useSocketHook } from 'apps/seller/utils/useSocketHook'
import { selectColor } from 'apps/seller/utils/functions'
import Select from 'react-select'
import styles from './page.module.css'
import { useRouter } from 'next/navigation'

type Tracker = {
  id: string
  displayId: string
  temperature: number
  humidity: number
  battery: number
  name?: string
  trackerId?: string
  lastUpdatedAt?: string
  packageName?: string
}

type TrackPoint = { lat: number; lng: number }

interface TemperatureData {
  temp: string
  timeStamp: string
  alert: boolean
}

interface TemperatureRecord {
  timeStamp: string
  temp: number | string
  alert: boolean
}

interface HumidityRecord {
  createdAt: string
  humidity: number
}

interface BatteryRecord {
  createdAt: string
  battery: number
}

export default function TrackOrderPage() {
  const searchParams = useSearchParams()
   const router = useRouter()
  const id = searchParams?.get('id') || ''
  const token = Cookies.get('accessToken')
  
  const [trackerList, setTrackerList] = useState<any[]>([])
  const [trackData, settrackData] = useState<any>({})
  const [trackDataId, setTrackDataId] = useState('AllSummary')
  const [selectedTrackerId, setSelectedTrackerId] = useState<string>('AllSummary')
  const [loading, setLoading] = useState<boolean>(false)
  const [isMoving, setIsMoving] = useState(false)
  const mapInstanceRef = useRef<any>(null)
  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const vehicleMarkerRef = useRef<any>(null)
  const moveIntervalRef = useRef<number | null>(null)
  const routeIndexRef = useRef(0)
  const [mapPath, setMapPath] = useState<TrackPoint[]>([])
  const [mapLatLngs, setMapLatLngs] = useState<[number, number][]>([])
  const [trackerId, setTackerId] = useState<any>({
    label: 'All Summary',
    value: 'AllSummary',
  })
  const [MaxTemp, setMaxTemp] = useState('')
  const [MinTemp, setMinTemp] = useState('')

  useSocketHook()

  // API Functions
  const getTrackerList = async () => {
    if (!id || !token) return
    setLoading(true)
    try {
      const response = await fetch(
        `${process?.env?.NEXT_PUBLIC_SOCKET_URL}/getOrderTracker/${id}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      )
      const result = await response.json()
      if (result?.data) {
        setTrackerList(result.data)
        if (result.data.length > 0 && selectedTrackerId === 'AllSummary') {
          setSelectedTrackerId(result.data[0].trackerId || 'AllSummary')
          setTrackDataId(result.data[0].trackerId || 'AllSummary')
        }
      }
    } catch (error) {
      console.error('Error fetching tracker list:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDataByOrderId = async () => {
    if (!id || !token) return
    setLoading(true)
    try {
      const response = await fetch(
        `${process?.env?.NEXT_PUBLIC_SOCKET_URL}/getCommonTracking/${id}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      )
      const result = await response.json()
      if (result?.data) {
        settrackData(result.data)
      }
    } catch (error) {
      console.error('Error fetching tracking data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDataByTrackerID = async () => {
    if (!id || !trackDataId || trackDataId === 'AllSummary' || !token) return
    setLoading(true)
    try {
      const response = await fetch(
        `${process?.env?.NEXT_PUBLIC_SOCKET_URL}/getTracker/${trackDataId}/${id}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      )
      const result = await response.json()
      if (result?.data) {
        settrackData(result.data)
      }
    } catch (error) {
      console.error('Error fetching tracker data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Socket integration
  useEffect(() => {
    if (socket && id) {
      // Clean up previous listeners to prevent duplicates
      socket.off('successfullySubscribe')
      socket.off('liveTrackerData')
      socket.off('successfullySubscribeToSummarize')
      socket.off('liveCommonTrackerData')
      socket.off('successfullySubscribeToLocationUpdate')
      socket.off('UpdatedLocations')

      if (trackDataId !== 'AllSummary') {
        socket.on('successfullySubscribe', (data) => {
        })
        socket.on('liveTrackerData', (data) => {
          settrackData((prevData: any) => ({
            ...prevData,
            updatedAt: data?.updatedAt,
            alertCount: data?.alertCount,
            liveTemperature: [
              ...(prevData?.liveTemperature || []),
              data?.liveTemperature,
            ],
            liveLocation: [...(prevData?.liveLocation || []), data?.liveLocation],
            battery: [...(prevData?.battery || []), data?.battery],
            humidity: [...(prevData?.humidity || []), data?.humidity],
          }))
        })

        socket.emit('getTrackerData', { trackerId: trackDataId })
      } else {
        socket.on('successfullySubscribeToSummarize', (data) => {
        })
        socket.on('liveCommonTrackerData', (data) => {
          settrackData((prevData: any) => ({
            ...prevData,
            updatedAt: data?.updatedAt,
            alertCount: data?.alertCount,
            liveTemperature: [
              ...(prevData?.liveTemperature || []),
              data?.liveTemperature,
            ],
            liveLocation: [...(prevData?.liveLocation || []), data?.liveLocation],
            battery: [...(prevData?.battery || []), data?.battery],
            humidity: [...(prevData?.humidity || []), data?.humidity],
          }))
        })

        socket.emit('getAllTrackerData', { orderId: id })
      }
      socket.on('successfullySubscribeToLocationUpdate', (data) => {
      })
      socket.on('UpdatedLocations', (data) => {
        settrackData((prevData: any) => ({
          ...prevData,
          liveLocation: [...(prevData?.liveLocation || []), data?.liveLocation],
        }))
      })

      socket.emit('getLocationUpdates', { orderId: id })

      return () => {
        if (socket) {
          socket.off('successfullySubscribe')
          socket.off('liveTrackerData')
          socket.off('successfullySubscribeToSummarize')
          socket.off('liveCommonTrackerData')
          socket.off('successfullySubscribeToLocationUpdate')
          socket.off('UpdatedLocations')
        }
      }
    }
  }, [socket, trackDataId, id])

  useEffect(() => {
    if (id && token) {
      getTrackerList()
    }
  }, [id, token])

  useEffect(() => {
    if (id && token) {
      if (trackDataId === 'AllSummary') {
        getDataByOrderId()
      } else {
        getDataByTrackerID()
      }
    }
  }, [trackDataId, id, token])

  // Process track data
  const TrackOrderDetail = trackData
  const LiveTempData: TemperatureData[] = trackData?.liveTemperature || []
  const liveLocation = trackData?.liveLocation || []
  const humidityRecords: HumidityRecord[] = trackData?.humidity || []
  const batteryRecords: BatteryRecord[] = trackData?.battery || []

  // Map display logic from provided page
  const hasLiveLocation = Array.isArray(TrackOrderDetail?.liveLocation) && TrackOrderDetail.liveLocation.length > 0
  const isAllSummary = trackDataId === 'AllSummary'
  const integrityTracker = !!TrackOrderDetail?.integrityTracker
  const trackerListExists = Array.isArray(trackerList) && trackerList.length > 0

  // Map center logic
  let mapCenter = { lat: 0, lng: 0 }
  if (hasLiveLocation) {
    const lastLoc = TrackOrderDetail.liveLocation[TrackOrderDetail.liveLocation.length - 1]
    mapCenter = { lat: +lastLoc.lat, lng: +lastLoc.lan }
  } else if (TrackOrderDetail?.farmLocation) {
    mapCenter = {
      lat: +TrackOrderDetail.farmLocation.lat,
      lng: +TrackOrderDetail.farmLocation.lan,
    }
  }

  // Map display condition
  let shouldShowMap = false
  if (!integrityTracker) {
    shouldShowMap = true
  } else if (isAllSummary) {
    if (!trackerListExists) {
      shouldShowMap = true
    } else {
      shouldShowMap = false
    }
  } else {
    shouldShowMap = true
  }

  // Process trackers from API
  const processedTrackers: Tracker[] = useMemo(() => {
    if (trackerList.length > 0) {
      return trackerList.map((tracker: any) => ({
        id: tracker.trackerId || tracker.id || '',
        displayId: tracker.name || tracker.trackerId || tracker.displayId || '',
        temperature: parseFloat(tracker.temperature?.toString().split(' ')[0] || '0') || 0,
        humidity: parseFloat(tracker.humidity?.toString() || '0') || 0,
        battery: parseFloat(tracker.battery?.toString() || '0') || 0,
        name: tracker.name,
        trackerId: tracker.trackerId,
        lastUpdatedAt: tracker.lastUpdatedAt,
        packageName: tracker.packageName,
      }))
    }
    return []
  }, [trackerList])

  // Update selected tracker when trackers are loaded
  useEffect(() => {
    if (processedTrackers.length > 0 && selectedTrackerId === 'AllSummary') {
      setSelectedTrackerId(processedTrackers[0].id)
      setTrackDataId(processedTrackers[0].id)
    }
  }, [processedTrackers])

  // Last transmitted data calculation (from provided page)
  const LastTransmittedData: any =
    TrackOrderDetail?.liveTemperature?.length > 0 &&
    moment(
      TrackOrderDetail?.liveTemperature?.sort((a: any, b: any) => {
        return (
          new Date(b.timeStamp).getTime() - new Date(a.timeStamp).getTime()
        )
      })[0]?.timeStamp
    )?.format('MM/DD/YY HH mm')

  const LastBatteryData = TrackOrderDetail?.battery?.length > 0
    ? TrackOrderDetail?.battery
        ?.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
    : null

  // Process temperature data for chart
  const truncateToMinute = (timestamp: string): string => {
    return moment(timestamp)?.startOf('minute')?.toISOString()
  }

  // Find min/max temperatures (from provided page)
  const findMinMaxTemperatures = (LiveTempData: TemperatureData[]) => {
    if (LiveTempData?.length === 0) {
      return { minTemp: null, maxTemp: null }
    }

    let minTemp = LiveTempData?.[0]
    let maxTemp = LiveTempData?.[0]
    let alertCount = 0

    LiveTempData?.forEach((item) => {
      const temperature = parseFloat(item?.temp?.split(' ')?.[0])

      if (parseFloat(minTemp?.temp?.split(' ')?.[0]) > temperature) {
        minTemp = item
      }

      if (parseFloat(maxTemp?.temp?.split(' ')?.[0]) < temperature) {
        maxTemp = item
      }
      if (item.alert) {
        alertCount++
      }
    })

    return { minTemp, maxTemp, alertCount }
  }

  const { minTemp: minTempObj, maxTemp: maxTempObj, alertCount: calculatedAlertCount } = findMinMaxTemperatures(LiveTempData)

  const uniqueRecords: TemperatureRecord[] = useMemo(() => {
    if (!TrackOrderDetail?.liveTemperature) return []
    return TrackOrderDetail.liveTemperature.reduce(
      (acc: TemperatureRecord[], current: TemperatureRecord) => {
        const truncatedCurrent = truncateToMinute(current?.timeStamp)
        const exists = acc?.some(
          (item) => truncateToMinute(item?.timeStamp) === truncatedCurrent
        )
        if (!exists) {
          return [...acc, current]
        }
        return acc
      },
      []
    )
  }, [TrackOrderDetail])

  const combinedRecords = useMemo(() => {
    return uniqueRecords.map((tempRecord) => {
      const truncatedTempTime = truncateToMinute(tempRecord?.timeStamp)
      const matchingHumidityRecord = humidityRecords?.find(
        (humidityRecord) =>
          truncateToMinute(humidityRecord?.createdAt) === truncatedTempTime
      )
      const matchingBatteryRecord = batteryRecords?.find(
        (batteryRecord) =>
          truncateToMinute(batteryRecord?.createdAt) === truncatedTempTime
      )
      return {
        ...tempRecord,
        humidity: matchingHumidityRecord?.humidity,
        battery: matchingBatteryRecord?.battery,
      }
    })
  }, [uniqueRecords, humidityRecords, batteryRecords])

  // Process chart data from API (using logic from provided page)
  const chartData = useMemo(() => {
    if (!TrackOrderDetail?.liveTemperature?.length) {
      return { labels: [], datasets: [{ data: [] }] }
    }

    const sortedTemps = [...TrackOrderDetail.liveTemperature].sort((a: any, b: any) => {
      return new Date(b.timeStamp).getTime() - new Date(a.timeStamp).getTime()
    })

    const labels = sortedTemps.map((item: any) => {
      return moment(item?.timeStamp)?.format('MM/DD/YY HH mm')
    })

    const temps = sortedTemps.map((item: any) => {
      return +item?.temp?.split(' ')[0]
    })

    return {
      labels,
      datasets: [
        {
          label: '',
          backgroundColor: 'rgba(76, 223, 232, 1)',
          borderColor: 'rgba(76, 223, 232, 1)',
          data: temps,
        },
      ],
    }
  }, [TrackOrderDetail])

  // Chart data for Recharts (keeping existing format)
  const rechartsData = useMemo(() => {
    if (uniqueRecords.length === 0) {
      return { data: [], temps: [] }
    }
    const sortedTemps = [...uniqueRecords]
      .sort((a, b) => new Date(a.timeStamp).getTime() - new Date(b.timeStamp).getTime())
      .slice(-5)
    
    const temps = sortedTemps.map((item) => {
      const tempStr = typeof item.temp === 'string' ? item.temp : item.temp.toString()
      return parseFloat(tempStr.split(' ')[0] || '0')
    })
    
    const timeLabels = sortedTemps.map((item) =>
      moment(item.timeStamp).format('HH:mm')
    )
    
    const data = timeLabels.map((time, idx) => ({
      time,
      temp: temps[idx] ?? (temps.length > 0 ? temps[temps.length - 1] : 0)
    }))
    
    return { data, temps }
  }, [uniqueRecords])

  // Update map path from live location data
  useEffect(() => {
    if (liveLocation && liveLocation.length > 0) {
      const sortedLocations = [...liveLocation].sort(
        (a: any, b: any) =>
          new Date(a.timeStamp).getTime() - new Date(b.timeStamp).getTime()
      )
      const path = sortedLocations.map((loc: any) => ({
        lat: parseFloat(loc.lat?.toString() || '0'),
        lng: parseFloat(loc.lan?.toString() || '0'),
      }))
      setMapPath(path)
      setMapLatLngs(path.map(({ lat, lng }) => [lat, lng] as [number, number]))
    } else if (TrackOrderDetail?.farmLocation) {
      // Fallback to farm location
      const farmLoc = {
        lat: parseFloat(TrackOrderDetail.farmLocation.lat?.toString() || '0'),
        lng: parseFloat(TrackOrderDetail.farmLocation.lan?.toString() || '0'),
      }
      setMapPath([farmLoc])
      setMapLatLngs([[farmLoc.lat, farmLoc.lng]])
    } else {
      // Default path if no data
      const defaultPath: TrackPoint[] = [
        { lat: 54.716, lng: 25.173 },
        { lat: 54.709, lng: 25.205 },
        { lat: 54.7, lng: 25.23 },
        { lat: 54.694, lng: 25.257 },
        { lat: 54.691, lng: 25.28 },
        { lat: 54.69, lng: 25.302 },
        { lat: 54.689, lng: 25.325 },
        { lat: 54.687, lng: 25.348 },
      ]
      setMapPath(defaultPath)
      setMapLatLngs(defaultPath.map(({ lat, lng }) => [lat, lng] as [number, number]))
    }
  }, [liveLocation, TrackOrderDetail])

  // Update max/min temp from API data
  useEffect(() => {
    if (TrackOrderDetail?.liveTemperature?.length > 0) {
      const tempData = TrackOrderDetail?.liveTemperature.map((item: any) => {
        return +item.temp?.split(' ')[0]
      })
      const min: any = Math.min(...tempData)
      const max: any = Math.max(...tempData)
      setMaxTemp(TrackOrderDetail?.maxTemp || maxTempObj?.temp || '')
      setMinTemp(TrackOrderDetail?.minTemp || minTempObj?.temp || '')
    }
  }, [TrackOrderDetail, maxTempObj, minTempObj])

  const maxTemp = useMemo(() => {
    if (rechartsData.temps.length === 0) {
      if (MaxTemp && typeof MaxTemp === 'string') {
        return parseFloat(MaxTemp.split(' ')[0] || '0')
      }
      if (maxTempObj?.temp) {
        return parseFloat(maxTempObj.temp.split(' ')[0] || '0')
      }
      return 0
    }
    return Math.max(...rechartsData.temps)
  }, [rechartsData, MaxTemp, maxTempObj])

  const minTemp = useMemo(() => {
    if (rechartsData.temps.length === 0) {
      if (MinTemp && typeof MinTemp === 'string') {
        return parseFloat(MinTemp.split(' ')[0] || '0')
      }
      if (minTempObj?.temp) {
        return parseFloat(minTempObj.temp.split(' ')[0] || '0')
      }
      return 0
    }
    return Math.min(...rechartsData.temps)
  }, [rechartsData, MinTemp, minTempObj])

  // Calculate alert count (using calculatedAlertCount from findMinMaxTemperatures)
  const alertCount = useMemo(() => {
    return calculatedAlertCount || uniqueRecords.filter((item) => item.alert).length
  }, [calculatedAlertCount, uniqueRecords])

  // Get last transmitted data (using format from provided page)
  const lastTransmittedData = useMemo(() => {
    if (LastTransmittedData) {
      return LastTransmittedData
    }
    if (LiveTempData.length > 0) {
      const sorted = [...LiveTempData].sort(
        (a: any, b: any) =>
          new Date(b.timeStamp).getTime() - new Date(a.timeStamp).getTime()
      )
      return moment(sorted[0]?.timeStamp)?.format('MM/DD/YY HH mm')
    }
    return 'N/A'
  }, [LastTransmittedData, LiveTempData])

  // Get order status (from provided page)
  const getOrderStatus = () => {
    const status = TrackOrderDetail?.orderStatus
    switch (status) {
      case 'OPEN':
        return { name: 'Open', class: 'status_open' }
      case 'READY_FOR_PICKUP_SELLER':
        return { name: 'Ready for pickup', class: 'status_pickup' }
      case 'IN_TRANSIT_PPD':
        return { name: 'In Transit PPD', class: 'status_transnit' }
      case 'IN_TRANSIT':
        return { name: 'In Transit', class: 'status_transnit' }
      case 'PROCESSING':
        return { name: 'Processing', class: 'status_open' }
      case 'READY_FOR_PICKUP_PPD':
        return { name: 'Ready for pickup', class: 'status_pickup' }
      case 'DELIVERED':
        return { name: 'Delivered', class: 'status_delivered' }
      case 'RETURNED':
        return { name: 'Returned', class: 'status_returned' }
      case 'CANCELLED':
        return { name: 'Cancelled', class: 'status_returned' }
      default:
        return { name: status || 'N/A', class: '' }
    }
  }

  const handleTrackerChange = (selectedOption: any) => {
    setTackerId(selectedOption)
    setTrackDataId(selectedOption?.value)
    setSelectedTrackerId(selectedOption?.value)
  }
  // Create vehicle icon helper - will be called after Leaflet is loaded
  const createVehicleIcon = (L: any) => {
    if (!L || !L.icon) return undefined
    try {
      return L.icon({
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/744/744465.png',
        iconSize: [40, 40],
        iconAnchor: [30, 20]
      })
    } catch (error) {
      console.warn('Error creating vehicle icon:', error)
      return undefined
    }
  }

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
    if (moveIntervalRef.current !== null || mapLatLngs.length === 0) return
    moveIntervalRef.current = window.setInterval(() => {
      routeIndexRef.current = (routeIndexRef.current + 1) % mapLatLngs.length
      const [lat, lng] = mapLatLngs[routeIndexRef.current]
      setVehiclePosition(lat, lng)
    }, 1000)
    setIsMoving(true)
  }, [setVehiclePosition, mapLatLngs])

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current || mapLatLngs.length === 0) return

    let isMounted = true

    loadLeaflet().then(L => {
      if (!L || !isMounted || !mapContainerRef.current || mapLatLngs.length === 0) return

      try {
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

        if (mapLatLngs.length > 0) {
          const routeLine = L.polyline(mapLatLngs, {
            color: '#111',
            weight: 4,
            opacity: 0.9
          }).addTo(map)

          map.fitBounds(routeLine.getBounds(), { padding: [30, 30] })

          if (mapLatLngs.length > 1) {
            try {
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
            } catch (error) {
              console.warn('Error creating circle markers:', error)
            }
          }

          // Create icon only after Leaflet is confirmed loaded
          const icon = createVehicleIcon(L)
          const markerOptions: any = {}
          if (icon) {
            markerOptions.icon = icon
          }

          try {
            const marker = L.marker(mapLatLngs[0], markerOptions).addTo(map)
            vehicleMarkerRef.current = marker
          } catch (error) {
            console.warn('Error creating vehicle marker:', error)
            // Try without icon as fallback
            try {
              const marker = L.marker(mapLatLngs[0]).addTo(map)
              vehicleMarkerRef.current = marker
            } catch (fallbackError) {
              console.error('Error creating marker without icon:', fallbackError)
            }
          }
        }
      } catch (error) {
        console.error('Error initializing map:', error)
      }
    }).catch(error => {
      console.error('Error loading Leaflet:', error)
    })

    return () => {
      isMounted = false
      stopMoving()
      if (mapInstanceRef.current) {
        try {
          ;(mapInstanceRef.current as any).remove()
        } catch (error) {
          console.warn('Error removing map:', error)
        }
        mapInstanceRef.current = null
      }
      vehicleMarkerRef.current = null
    }
  }, [loadLeaflet, stopMoving, mapLatLngs])

  // Update vehicle position when location data changes
  useEffect(() => {
    if (liveLocation && liveLocation.length > 0 && vehicleMarkerRef.current) {
      const lastLocation = liveLocation[liveLocation.length - 1]
      const lat = parseFloat(lastLocation.lat?.toString() || '0')
      const lng = parseFloat(lastLocation.lan?.toString() || '0')
      if (lat !== 0 && lng !== 0) {
        setVehiclePosition(lat, lng)
        if (mapInstanceRef.current) {
          mapInstanceRef.current.setView([lat, lng], mapInstanceRef.current.getZoom())
        }
      }
    }
  }, [liveLocation])

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
         <button className={styles.backLink} onClick={() => router.back()}>
          Back to Order Page
         </button>
      </div>

      <div className={styles.topGrid}>
        {shouldShowMap && (
          <div className={`${styles.card} ${styles.mapCard}`}>
            <div className={styles.mapContainer}>
              <div ref={mapContainerRef} className={styles.map} />
            </div>

            <div className={styles.alertRow}>
                <span className={styles.alertLabel}>Set Alert</span>
                <div className={styles.alertPill}>
                  <span className={styles.alertValue}>{maxTemp > 0 ? maxTemp.toFixed(2) : '28.91'}°C</span>
                  <span className={styles.alertDivider} />
                  <span className={styles.alertValue}>{minTemp > 0 ? minTemp.toFixed(2) : '24.91'}°C</span>
                </div>
            </div>
          </div>
        )}

        <div className={`${styles.card} ${styles.monitorCard}`}>
          <div className={styles.monitorHeader + ' p-3'}>
            <div className={styles.monitorTitle}>Temperature Monitor</div>
            <div className={styles.monitorTimestamp}>
              Last data transmitted on {lastTransmittedData || 'N/A'}{' '}
              {LastBatteryData?.battery &&
                ` with ${LastBatteryData?.battery}% Battery`}
            </div>
          </div>

          {/* Tracker Select Dropdown (from provided page) */}
          {integrityTracker && (
            <div style={{ padding: '0 12px', marginBottom: '12px' }}>
              <Select
                value={trackerId}
                onChange={handleTrackerChange}
                theme={selectColor}
                styles={{
                  control: (base) => ({
                    ...base,
                    width: '100%',
                  }),
                }}
                placeholder="Tracker(Summary)"
                options={[
                  { label: 'All Summary', value: 'AllSummary' },
                  ...(trackerList?.length > 0
                    ? trackerList.map((item: any) => ({
                        label: item.name || item.trackerId || 'Tracker',
                        value: item.trackerId,
                      }))
                    : []),
                ]}
              />
            </div>
          )}

          <div className={styles.trackerList}>
            {processedTrackers.length > 0 ? (
              processedTrackers.map((tracker, idx) => {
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
                      onChange={() => {
                        setSelectedTrackerId(tracker.id)
                        setTrackDataId(tracker.id)
                      }}
                    />
                    <span className={styles.trackerId}>{tracker.displayId}</span>
                    <span className={styles.trackerTemp}>
                      {tracker.temperature.toFixed(2)} °C
                    </span>
                    <span className={styles.trackerHum}>{tracker.humidity.toFixed(2)}%</span>
                    <span className={styles.trackerBattery}>
                      {tracker.battery.toFixed(0)}% Battery
                    </span>
                  </label>
                )
              })
            ) : (
              <div className='flex items-center justify-center p-4 text-center'>
                <span>No trackers available</span>
              </div>
            )}
          </div>

          <div className={styles.chartSection}>
            <ResponsiveContainer width='100%' height={220}>
              <AreaChart
                data={rechartsData.data}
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
                  domain={rechartsData.temps.length > 0 && rechartsData.temps.some(t => t > 0) ? [
                    Math.max(0, Math.floor(Math.min(...rechartsData.temps.filter(t => t > 0)) - 2)),
                    Math.ceil(Math.max(...rechartsData.temps) + 2)
                  ] : [20, 30]}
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
              <div className={styles.statValue}>{alertCount}</div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statLabel}>Maximum</div>
              <div className={styles.statValue}>{maxTemp > 0 ? maxTemp.toFixed(2) : '0'} °C</div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statLabel}>Minimum</div>
              <div className={styles.statValue}>{minTemp > 0 ? minTemp.toFixed(2) : '0'} °C</div>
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
        {processedTrackers.length > 0 ? (
          processedTrackers.map((tracker, idx) => {
            const lastRecord = combinedRecords
              .filter((rec: any) => rec.trackerId === tracker.id || !rec.trackerId)
              .sort((a: any, b: any) => 
                new Date(b.timeStamp).getTime() - new Date(a.timeStamp).getTime()
              )[0]
            
            const temp = lastRecord 
              ? (typeof lastRecord.temp === 'string' 
                  ? parseFloat(lastRecord.temp.split(' ')[0] || '0') 
                  : lastRecord.temp)
              : tracker.temperature
            const humidity = lastRecord?.humidity || tracker.humidity
            const lastUpdate = tracker.lastUpdatedAt 
              ? moment(tracker.lastUpdatedAt).format('h:mm:ss A DD MMM YYYY')
              : lastRecord?.timeStamp
                ? moment(lastRecord.timeStamp).format('h:mm:ss A DD MMM YYYY')
                : 'N/A'
            const hasAlert = lastRecord?.alert || false

            return (
              <div key={`${tracker.id}-${idx}`} className={styles.tableRow}>
                <span className={styles.boxId}>{tracker.packageName || `BOX-${idx + 1}`}</span>
                <span className={styles.trackerInfo}>{tracker.displayId || tracker.trackerId || 'N/A'}</span>
                <span className={styles.tempInfo}>
                  <svg className={styles.tempIcon} width="14" height="10" viewBox="0 0 14 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 5C1 5 2.5 3 4.5 3C6.5 3 7.5 5 9.5 5C11.5 5 13 3 13 3" stroke="#4b5563" strokeWidth="1.5" strokeLinecap="round"/>
                    <path d="M1 7C1 7 2.5 5 4.5 5C6.5 5 7.5 7 9.5 7C11.5 7 13 5 13 5" stroke="#4b5563" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  <span>{temp.toFixed(2)} °C</span>
                  <svg className={styles.humidityIcon} width="12" height="14" viewBox="0 0 12 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M6 1C6 1 8 3.5 8 6C8 7.65685 6.65685 9 5 9C3.34315 9 2 7.65685 2 6C2 3.5 4 1 6 1Z" stroke="#4b5563" strokeWidth="1.2" fill="#4b5563" fillOpacity="0.3"/>
                    <path d="M6 9V13" stroke="#4b5563" strokeWidth="1.2" strokeLinecap="round"/>
                  </svg>
                  <span>{typeof humidity === 'number' ? humidity.toFixed(2) : humidity}%</span>
                </span>
                <span className={styles.timeInfo}>{lastUpdate}</span>
                <span className={styles.statusCell}>
                  <span className={styles.alertText}>{hasAlert ? 'Yes' : 'No'}</span>
                  <span className={styles.statusBadge}>Active</span>
                </span>
              </div>
            )
          })
        ) : (
          <div className={styles.tableRow}>
            <span style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '20px' }}>
              No tracker data available
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
