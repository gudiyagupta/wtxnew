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
import { GoogleMap, useLoadScript, Marker, Polyline } from '@react-google-maps/api'
import { useQuery } from '@apollo/client'
import { GET_ORDER_DETAIL } from 'apps/seller/graphql/queries/new-rfq'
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

interface LocationRecord {
  lat: string | number
  lan: string | number
  timeStamp?: string
}

// Self-contained inline icons (no external CDN) for the current/live tracker position marker,
// picked based on the order's transportedBy mode (Road/Air/Sea/Rail).
const svgToDataUrl = (svgBody: string) =>
  `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="18" fill="#0d63f3" stroke="#ffffff" stroke-width="3"/>
      ${svgBody}
    </svg>`
  )}`

const TRUCK_ICON_URL = svgToDataUrl(`
  <g fill="#ffffff">
    <rect x="8" y="14" width="15" height="10" rx="1.2"/>
    <path d="M23 17h5.5l3.5 4v3h-9z"/>
    <circle cx="14" cy="25.5" r="2.4" fill="#0d63f3" stroke="#ffffff" stroke-width="1.3"/>
    <circle cx="27" cy="25.5" r="2.4" fill="#0d63f3" stroke="#ffffff" stroke-width="1.3"/>
  </g>
`)

const PLANE_ICON_URL = svgToDataUrl(`
  <path fill="#ffffff" d="M20 6l2 9 9 4-9 1.3v6.7l3 3v2l-5-1.6-5 1.6v-2l3-3v-6.7l-9-1.3 9-4z"/>
`)

const SHIP_ICON_URL = svgToDataUrl(`
  <g fill="#ffffff">
    <path d="M10 25l2-7h16l2 7a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2z"/>
    <rect x="18.5" y="12" width="2" height="7"/>
    <path d="M20.5 13l6 4-6 1.2z"/>
  </g>
`)

const TRAIN_ICON_URL = svgToDataUrl(`
  <g fill="#ffffff">
    <rect x="12" y="11" width="16" height="14" rx="3"/>
    <rect x="15" y="14" width="4" height="4" fill="#0d63f3"/>
    <rect x="21" y="14" width="4" height="4" fill="#0d63f3"/>
    <circle cx="16" cy="27" r="1.6"/>
    <circle cx="24" cy="27" r="1.6"/>
  </g>
`)

const TRANSPORT_ICON_BY_MODE: Record<string, string> = {
  road: TRUCK_ICON_URL,
  air: PLANE_ICON_URL,
  sea: SHIP_ICON_URL,
  rail: TRAIN_ICON_URL,
}

// Long-distance legs (e.g. farm pickup to a far-away current position) are drawn as a stylized
// curved arc rather than a straight/road line, matching how flight-tracker style UIs show routes.
function getCurvedPath(start: TrackPoint, end: TrackPoint, bendFactor = 0.18, segments = 64): TrackPoint[] {
  const latDiff = end.lat - start.lat
  const lngDiff = end.lng - start.lng
  const controlPoint = {
    lat: (start.lat + end.lat) / 2 - lngDiff * bendFactor,
    lng: (start.lng + end.lng) / 2 + latDiff * bendFactor,
  }

  const points: TrackPoint[] = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    points.push({
      lat: (1 - t) ** 2 * start.lat + 2 * (1 - t) * t * controlPoint.lat + t ** 2 * end.lat,
      lng: (1 - t) ** 2 * start.lng + 2 * (1 - t) * t * controlPoint.lng + t ** 2 * end.lng,
    })
  }
  return points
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
  const [trackerId, setTackerId] = useState<any>({
    label: 'All Summary',
    value: 'AllSummary',
  })
  const [MaxTemp, setMaxTemp] = useState('')
  const [MinTemp, setMinTemp] = useState('')

  // Google Maps loader for the inline full-route map (pickup → current → destination).
  const { isLoaded: isMapLoaded, loadError: mapLoadError } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''
  })
  const mapRef = useRef<google.maps.Map | null>(null)
  const [mapReady, setMapReady] = useState(false)
  const onMapLoad = useCallback((map: google.maps.Map) => {
    mapRef.current = map
    setMapReady(true)
  }, [])
  const onMapUnmount = useCallback(() => {
    mapRef.current = null
    setMapReady(false)
  }, [])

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
  const isAllSummary = trackDataId === 'AllSummary'
  const integrityTracker = !!TrackOrderDetail?.integrityTracker
  const trackerListExists = Array.isArray(trackerList) && trackerList.length > 0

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

  // ---- Inline full-route map: pickup (green) → current (vehicle) → destination (red) ----
  // Reuses this page's live trackData (current position + farmLocation) — no new tracking
  // fetch and no second socket. Destination comes from the order's delivery address.
  const liveLocationData: LocationRecord[] =
    trackData?.liveLocation && Array.isArray(trackData.liveLocation)
      ? trackData.liveLocation
      : []
  const farmLocation = trackData?.farmLocation

  const sortedLocations = liveLocationData
    .filter((loc): loc is LocationRecord => Boolean(loc))
    .sort((a: any, b: any) => {
      const timeA = a?.timeStamp ? new Date(a.timeStamp).getTime() : 0
      const timeB = b?.timeStamp ? new Date(b.timeStamp).getTime() : 0
      return timeA - timeB
    })

  const farmPoint: TrackPoint | null = useMemo(() => {
    return farmLocation && farmLocation.lat && farmLocation.lan
      ? {
          lat: parseFloat(farmLocation.lat?.toString()),
          lng: parseFloat(farmLocation.lan?.toString()),
        }
      : null
  }, [farmLocation])

  const livePoints: TrackPoint[] = useMemo(() => {
    return sortedLocations
      .map((loc) => ({
        lat: parseFloat(loc?.lat?.toString()),
        lng: parseFloat(loc?.lan?.toString()),
      }))
      .filter((point) => !Number.isNaN(point.lat) && !Number.isNaN(point.lng))
  }, [sortedLocations])

  const hasLiveLocation = livePoints.length > 0
  const currentPoint = hasLiveLocation ? livePoints[livePoints.length - 1] : null

  // Glide the vehicle marker smoothly between GPS pings (like a Zomato/Swiggy live-order map)
  // instead of it teleporting to each new position. Only the marker's visual position animates —
  // the route line, bounds-fitting, etc. all key off the real currentPoint so they stay accurate.
  const [animatedVehiclePosition, setAnimatedVehiclePosition] = useState<TrackPoint | null>(null)
  const vehicleAnimationFrameRef = useRef<number | null>(null)
  useEffect(() => {
    if (!currentPoint) return
    setAnimatedVehiclePosition((prevPosition) => {
      const from = prevPosition || currentPoint
      if (from.lat === currentPoint.lat && from.lng === currentPoint.lng) return from

      if (vehicleAnimationFrameRef.current) cancelAnimationFrame(vehicleAnimationFrameRef.current)
      const duration = 1000
      const startTime = performance.now()
      const tick = (now: number) => {
        const t = Math.min((now - startTime) / duration, 1)
        const eased = 1 - Math.pow(1 - t, 3)
        setAnimatedVehiclePosition({
          lat: from.lat + (currentPoint.lat - from.lat) * eased,
          lng: from.lng + (currentPoint.lng - from.lng) * eased,
        })
        if (t < 1) vehicleAnimationFrameRef.current = requestAnimationFrame(tick)
      }
      vehicleAnimationFrameRef.current = requestAnimationFrame(tick)
      return from
    })
    return () => {
      if (vehicleAnimationFrameRef.current) cancelAnimationFrame(vehicleAnimationFrameRef.current)
    }
  }, [currentPoint])

  // Transport mode (Road/Air/Sea/Rail) + delivery destination come from the order's own detail
  // record (same "id" as this page's orderId) — not from the tracking REST endpoints above.
  const { data: orderDetailData } = useQuery(GET_ORDER_DETAIL, {
    variables: { orderId: id },
    skip: !id,
  })

  const orderDetail = orderDetailData?.getOrderDetailsById?.data
  const transportedBy: string = orderDetail?.transportedBy || ''
  const vehicleIconUrl = TRANSPORT_ICON_BY_MODE[transportedBy.toLowerCase()] || TRUCK_ICON_URL

  const destinationAddress = orderDetail?.deliveryAddress
  const destinationAddressText = useMemo(() => {
    if (!destinationAddress) return ''
    return [
      destinationAddress.addressLine1,
      destinationAddress.addressLine2,
      destinationAddress.city,
      destinationAddress.state,
      destinationAddress.postalCode,
      destinationAddress.pincode,
      destinationAddress.country,
    ]
      .filter(Boolean)
      .join(', ')
  }, [destinationAddress])

  // The order's delivery address record already carries lat/lng directly — use that when present.
  // Only fall back to geocoding the text address (client-side, via the Maps SDK already loaded)
  // when coordinates weren't populated. If neither is available, no destination pin is shown —
  // never a guessed location.
  const destinationCoords: TrackPoint | null = useMemo(() => {
    const lat = parseFloat(destinationAddress?.latitude)
    const lng = parseFloat(destinationAddress?.longitude)
    return !Number.isNaN(lat) && !Number.isNaN(lng) && (lat !== 0 || lng !== 0) ? { lat, lng } : null
  }, [destinationAddress])

  const [geocodedDestination, setGeocodedDestination] = useState<TrackPoint | null>(null)
  useEffect(() => {
    if (!isMapLoaded || destinationCoords || !destinationAddressText) {
      setGeocodedDestination(null)
      return
    }
    let cancelled = false
    new google.maps.Geocoder()
      .geocode({ address: destinationAddressText })
      .then((result) => {
        if (cancelled) return
        const location = result.results?.[0]?.geometry?.location
        setGeocodedDestination(location ? { lat: location.lat(), lng: location.lng() } : null)
      })
      .catch((error) => {
        console.error('Error geocoding delivery address:', error)
        if (!cancelled) setGeocodedDestination(null)
      })
    return () => {
      cancelled = true
    }
  }, [isMapLoaded, destinationCoords, destinationAddressText])

  const destinationPoint = destinationCoords || geocodedDestination

  // Traveled leg (farm → current position): a solid curved arc — a stylized line, not a literal
  // road route, since origin/current can be in entirely different countries.
  const traveledPath: TrackPoint[] = useMemo(() => {
    if (farmPoint && currentPoint) return getCurvedPath(farmPoint, currentPoint)
    if (livePoints.length > 1) return livePoints
    return []
  }, [farmPoint, currentPoint, livePoints])

  // Remaining leg (current position → destination): dashed, since it hasn't happened yet.
  const remainingPath: TrackPoint[] = useMemo(() => {
    const origin = currentPoint || farmPoint
    if (origin && destinationPoint) return getCurvedPath(origin, destinationPoint)
    return []
  }, [currentPoint, farmPoint, destinationPoint])

  // No arbitrary default point — if the order truly has no location data, the map shows an empty state instead of a fake pin.
  const hasMapData = Boolean(farmPoint || currentPoint || destinationPoint)
  const mapCenter = currentPoint || farmPoint || destinationPoint || undefined

  // Keep every known point (farm, current, destination) in view once the map instance is ready.
  useEffect(() => {
    if (!mapReady || !mapRef.current) return
    const allPoints = [...traveledPath, ...remainingPath]
    if (allPoints.length < 2) return
    const bounds = new google.maps.LatLngBounds()
    allPoints.forEach((point) => bounds.extend(point))
    mapRef.current.fitBounds(bounds, 48)
  }, [mapReady, traveledPath, remainingPath])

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
              {mapLoadError && (
                <div className={styles.mapSkeleton} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <p>Unable to load the map. Please try again later.</p>
                </div>
              )}
              {!isMapLoaded && !mapLoadError && <div className={styles.mapSkeleton} />}
              {isMapLoaded && !hasMapData && (
                <div className={styles.mapSkeleton} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <p>No location data available for this order yet.</p>
                </div>
              )}
              {isMapLoaded && hasMapData && (
                <GoogleMap
                  mapContainerClassName={`${styles.map} ${styles.mapVisible}`}
                  zoom={traveledPath.length > 1 || remainingPath.length > 1 ? 10 : 12}
                  center={mapCenter}
                  onLoad={onMapLoad}
                  onUnmount={onMapUnmount}
                  options={{ streetViewControl: true, mapTypeControl: true, zoomControl: true, fullscreenControl: true, gestureHandling: 'greedy' }}
                >
                  {traveledPath.length > 1 && (
                    <Polyline
                      path={traveledPath}
                      options={{ strokeColor: '#0d63f3', strokeOpacity: 0.85, strokeWeight: 4 }}
                    />
                  )}
                  {remainingPath.length > 1 && (
                    <Polyline
                      path={remainingPath}
                      options={{
                        strokeOpacity: 0,
                        strokeColor: '#94a3b8',
                        icons: [{
                          icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, scale: 3 },
                          offset: '0',
                          repeat: '12px',
                        }],
                      }}
                    />
                  )}
                  {farmPoint && (
                    <Marker
                      position={farmPoint}
                      title='Farm / Pickup Location'
                      icon={{
                        path: google.maps.SymbolPath.CIRCLE,
                        scale: 7,
                        fillColor: '#22c55e',
                        fillOpacity: 1,
                        strokeColor: '#fff',
                        strokeWeight: 2,
                      }}
                    />
                  )}
                  {hasLiveLocation && currentPoint && (
                    <Marker
                      position={animatedVehiclePosition || currentPoint}
                      title={`Current Location${transportedBy ? ` (${transportedBy})` : ''}`}
                      icon={{
                        url: vehicleIconUrl,
                        scaledSize: new google.maps.Size(40, 40),
                        anchor: new google.maps.Point(20, 20),
                      }}
                    />
                  )}
                  {destinationPoint && (
                    <Marker
                      position={destinationPoint}
                      title='Delivery Destination'
                      icon={{
                        path: google.maps.SymbolPath.CIRCLE,
                        scale: 7,
                        fillColor: '#ef4444',
                        fillOpacity: 1,
                        strokeColor: '#fff',
                        strokeWeight: 2,
                      }}
                    />
                  )}
                </GoogleMap>
              )}
              {isMapLoaded && hasLiveLocation && (
                <div className={styles.mapLiveBadge}>
                  <span className={styles.liveDot} />
                  Live
                </div>
              )}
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
