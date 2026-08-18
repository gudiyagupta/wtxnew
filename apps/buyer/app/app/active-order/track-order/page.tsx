'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useSearchParams, usePathname } from 'next/navigation'
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  XAxis,
  YAxis
} from 'recharts'
import moment from 'moment'
import Cookies from 'js-cookie'
import { useMutation, useQuery } from '@apollo/client'
import { GoogleMap, useLoadScript, Marker, Polyline } from '@react-google-maps/api'
import { SET_TEMPERATURE_ALERT } from 'apps/buyer/graphql/queries'
import { GET_ORDER_DETAIL } from 'apps/buyer/graphql/queries/new-rfq/new-rfq'
import { socket } from 'apps/buyer/utils/socket'
import { useSocketHook } from 'apps/buyer/utils/useSocketHook'
import toast from 'react-hot-toast'
import styles from './page.module.css'

type Tracker = {
  id: string
  displayId: string
  temperature: number
  humidity: number
  battery: number
  name?: string
  trackerId?: string
}

type TrackPoint = { lat: number; lng: number }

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
  const pathName = usePathname()
  const orderId = searchParams?.get('id') || ''
  const token = Cookies.get('accessToken')
  
  // Socket hook initialization
  useSocketHook(pathName || '')

  // State management
  const [trackerList, setTrackerList] = useState<any[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [trackData, setTrackData] = useState<any>(null)
  const [trackDataId, setTrackDataId] = useState('AllSummary')
  const [selectedTrackerId, setSelectedTrackerId] = useState<string>('AllSummary')
  const [MaxTemp, setMaxTemp] = useState('')
  const [MinTemp, setMinTemp] = useState('')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [setAlert] = useMutation(SET_TEMPERATURE_ALERT)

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

  // API Functions
  const getTrackerList = async () => {
    if (!orderId || !token) return
    setLoading(true)
    try {
      const response = await fetch(
        `${process?.env?.NEXT_PUBLIC_SOCKET_URL}/getOrderTracker/${orderId}`,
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
        // When trackers exist (integrity-tracker order), default to the first tracker —
        // the per-order "getCommonTracking" summary carries no temperature/humidity/location
        // readings for such orders; those live on the individual tracker via getTracker.
        // This mirrors the mobile init flow and the seller web page.
        if (result.data.length > 0 && selectedTrackerId === 'AllSummary') {
          const firstTrackerId = result.data[0]?.trackerId || 'AllSummary'
          setSelectedTrackerId(firstTrackerId)
          setTrackDataId(firstTrackerId)
        }
      }
    } catch (error) {
      console.error('Error fetching tracker list:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDataByOrderId = async () => {
    if (!orderId || !token) return
    setLoading(true)
    try {
      const response = await fetch(
        `${process?.env?.NEXT_PUBLIC_SOCKET_URL}/getCommonTracking/${orderId}`,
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
        setTrackData(result.data)
        if (result.data?.maxTemp) setMaxTemp(result.data.maxTemp.toString())
        if (result.data?.minTemp) setMinTemp(result.data.minTemp.toString())
      }
    } catch (error) {
      console.error('Error fetching tracking data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDataByTrackerID = async () => {
    if (!orderId || !token || !trackDataId || trackDataId === 'AllSummary') return
    setLoading(true)
    try {
      const response = await fetch(
        `${process?.env?.NEXT_PUBLIC_SOCKET_URL}/getTracker/${trackDataId}/${orderId}`,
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
        setTrackData(result.data)
        if (result.data?.maxTemp) setMaxTemp(result.data.maxTemp.toString())
        if (result.data?.minTemp) setMinTemp(result.data.minTemp.toString())
      }
    } catch (error) {
      console.error('Error fetching tracker data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Socket listeners
  useEffect(() => {
    if (!socket || !orderId) return

    const handleLiveTrackerData = (data: any) => {
      setTrackData((prevData: any) => ({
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
    }

    const handleLiveCommonTrackerData = (data: any) => {
      setTrackData((prevData: any) => ({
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
    }

    const handleUpdatedLocations = (data: any) => {
      setTrackData((prevData: any) => ({
        ...prevData,
        liveLocation: [...(prevData?.liveLocation || []), data?.liveLocation],
      }))
    }

    if (socket) {
      if (trackDataId !== 'AllSummary') {
        socket.on('successfullySubscribe', () => {})
        socket.on('liveTrackerData', handleLiveTrackerData)
        socket.emit('getTrackerData', { trackerId: trackDataId })
      } else {
        socket.on('successfullySubscribeToSummarize', () => {})
        socket.on('liveCommonTrackerData', handleLiveCommonTrackerData)
        socket.emit('getAllTrackerData', { orderId })
      }

      socket.on('successfullySubscribeToLocationUpdate', () => {})
      socket.on('UpdatedLocations', handleUpdatedLocations)
      socket.emit('getLocationUpdates', { orderId })
    }

    return () => {
      if (socket) {
        socket.off('liveTrackerData', handleLiveTrackerData)
        socket.off('liveCommonTrackerData', handleLiveCommonTrackerData)
        socket.off('UpdatedLocations', handleUpdatedLocations)
      }
    }
  }, [socket, trackDataId, orderId])

  // Fetch data when trackDataId changes
  useEffect(() => {
    if (!orderId || !token) return
    if (trackDataId === 'AllSummary') {
      getDataByOrderId()
    } else {
      getDataByTrackerID()
    }
  }, [trackDataId, orderId, token])

  // Fetch tracker list on mount
  useEffect(() => {
    if (orderId && token) {
      getTrackerList()
    }
  }, [orderId, token])

  // Process temperature data for chart
  const LiveTempData = trackData?.liveTemperature || []
  const uniqueRecords: TemperatureRecord[] = LiveTempData.reduce(
    (acc: TemperatureRecord[], current: TemperatureRecord) => {
      const truncatedCurrent = moment(current?.timeStamp)
        ?.startOf('minute')
        ?.toISOString()
      const exists = acc?.some(
        (item) =>
          moment(item?.timeStamp)?.startOf('minute')?.toISOString() ===
          truncatedCurrent
      )
      if (!exists) {
        return [...acc, current]
      }
      return acc
    },
    []
  )

  const humidityRecords: HumidityRecord[] = trackData?.humidity || []
  const BatteryRecords: BatteryRecord[] = trackData?.battery || []

  const combinedRecords = uniqueRecords.map((tempRecord) => {
    const truncatedTempTime = moment(tempRecord?.timeStamp)
      ?.startOf('minute')
      ?.toISOString()
    const matchingHumidityRecord = humidityRecords?.find(
      (humidityRecord) =>
        moment(humidityRecord?.createdAt)?.startOf('minute')?.toISOString() ===
        truncatedTempTime
    )
    const matchingBatteryRecord = BatteryRecords?.find(
      (batteryRecord) =>
        moment(batteryRecord?.createdAt)?.startOf('minute')?.toISOString() ===
        truncatedTempTime
    )
    return {
      ...tempRecord,
      humidity: matchingHumidityRecord?.humidity,
      battery: matchingBatteryRecord?.battery,
    }
  })

  // Chart data processing
  const sortedTempData = [...(trackData?.liveTemperature || [])].sort(
    (a: any, b: any) =>
      new Date(b.timeStamp).getTime() - new Date(a.timeStamp).getTime()
  )

  const chartData = useMemo(() => {
    if (!sortedTempData.length) {
      return { data: [], temps: [] }
    }
    const temps = sortedTempData
      .slice(0, 20)
      .reverse()
      .map((item: any) => {
        const tempValue = typeof item.temp === 'string' 
          ? parseFloat(item.temp.split(' ')[0]) 
          : item.temp
        return tempValue || 0
      })
    const timeLabels = sortedTempData
      .slice(0, 20)
      .reverse()
      .map((item: any) => moment(item.timeStamp).format('HH:mm'))
    const data = timeLabels.map((time, idx) => ({
      time,
      temp: temps[idx] ?? 0,
    }))
    return { data, temps }
  }, [sortedTempData])

  const maxTempValue = useMemo(() => {
    if (!chartData.temps.length) return 0
    return Math.max(...chartData.temps)
  }, [chartData])

  const minTempValue = useMemo(() => {
    if (!chartData.temps.length) return 0
    return Math.min(...chartData.temps)
  }, [chartData])

  const alertCount = useMemo(() => {
    return LiveTempData.filter((item: any) => item.alert).length
  }, [LiveTempData])

  // Find min/max temperatures from data
  const findMinMaxTemperatures = (tempData: any[]) => {
    if (!tempData?.length) return { minTemp: null, maxTemp: null, alertCount: 0 }
    let minTemp = tempData[0]
    let maxTemp = tempData[0]
    let alertCount = 0
    tempData?.forEach((item) => {
      const temperature = parseFloat(
        typeof item?.temp === 'string' ? item?.temp?.split(' ')?.[0] : item?.temp
      )
      const minTempValue = parseFloat(
        typeof minTemp?.temp === 'string'
          ? minTemp?.temp?.split(' ')?.[0]
          : minTemp?.temp
      )
      const maxTempValue = parseFloat(
        typeof maxTemp?.temp === 'string'
          ? maxTemp?.temp?.split(' ')?.[0]
          : maxTemp?.temp
      )
      if (minTempValue > temperature) minTemp = item
      if (maxTempValue < temperature) maxTemp = item
      if (item.alert) alertCount++
    })
    return { minTemp, maxTemp, alertCount }
  }

  const { minTemp: minTempRecord, maxTemp: maxTempRecord } =
    findMinMaxTemperatures(LiveTempData)

  // Set Alert Handler
  const SetAlertHandler = async () => {
    setIsLoading(true)
    try {
      if (Number(MinTemp) === 0 || Number(MaxTemp) === 0) {
        toast.error('min and max temperature are mandatory')
        setIsLoading(false)
        return
      }
      const { data } = await setAlert({
        variables: {
          input: {
            maxTemp: Number(MaxTemp),
            minTemp: Number(MinTemp),
            orderId: orderId,
          },
        },
      })
      if (data?.setAlert?.success) {
        toast.success(data?.setAlert?.message)
        setTimeout(() => {
          if (trackDataId === 'AllSummary') {
            getDataByOrderId()
          } else {
            getDataByTrackerID()
          }
        }, 300)
      } else {
        toast.error(data?.setAlert?.message)
      }
    } catch (err: any) {
      console.log(err)
      toast.error(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  // Get last transmitted data
  const LastTransmittedData =
    sortedTempData.length > 0
      ? moment(sortedTempData[0]?.timeStamp)?.format('MM/DD/YY | HH:mm')
      : null

  const LastBatteryData =
    trackData?.battery?.length > 0
      ? trackData?.battery?.sort(
          (a: any, b: any) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )[0]
      : null
  // Get location data for map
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
    variables: { getOrderId: orderId },
    skip: !orderId,
  })

  const orderDetail = orderDetailData?.getOrder?.data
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


  // Get tracker display data
  const getTrackerDisplayData = () => {
    if (trackDataId === 'AllSummary') {
      // For All Summary, show aggregated data
      const lastTemp = sortedTempData[0]
      const lastHumidity = trackData?.humidity?.sort(
        (a: any, b: any) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )?.[0]
      const lastBattery = LastBatteryData
      return {
        id: 'AllSummary',
        displayId: 'All Summary',
        temperature:
          lastTemp && typeof lastTemp.temp === 'string'
            ? parseFloat(lastTemp.temp.split(' ')[0])
            : lastTemp?.temp || 0,
        humidity: lastHumidity?.humidity || 0,
        battery: lastBattery?.battery || 0,
      }
    } else {
      // For specific tracker
      const tracker = trackerList.find((t) => t.trackerId === trackDataId)
      const lastTemp = sortedTempData[0]
      const lastHumidity = trackData?.humidity?.sort(
        (a: any, b: any) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )?.[0]
      const lastBattery = LastBatteryData
      return {
        id: trackDataId,
        displayId: tracker?.name || trackDataId,
        temperature:
          lastTemp && typeof lastTemp.temp === 'string'
            ? parseFloat(lastTemp.temp.split(' ')[0])
            : lastTemp?.temp || 0,
        humidity: lastHumidity?.humidity || 0,
        battery: lastBattery?.battery || 0,
      }
    }
  }

  const handleTrackerChange = (trackerId: string) => {
    setSelectedTrackerId(trackerId)
    setTrackDataId(trackerId)
  }

  // The detail table lists readings for the currently selected tracker, so its "Box"
  // column shows that tracker's package/box name (matches the seller/mobile design).
  const selectedBoxLabel = useMemo(() => {
    const t = trackerList.find((tr) => tr?.trackerId === selectedTrackerId)
    return t?.packageName || t?.name || t?.trackerId || '—'
  }, [trackerList, selectedTrackerId])

  // Prepare trackers list for display
  const displayTrackers: Tracker[] = [
    {
      id: 'AllSummary',
      displayId: 'All Summary',
      temperature: getTrackerDisplayData().temperature,
      humidity: getTrackerDisplayData().humidity,
      battery: getTrackerDisplayData().battery,
    },
    ...trackerList.map((tracker) => {
      // Each tracker item from getOrderTracker carries its own current snapshot
      // (temperature/humidity/battery as pre-formatted strings, e.g. "20.01 °C").
      // Strip the unit and parse the numeric part, matching the mobile/seller logic.
      return {
        id: tracker.trackerId,
        displayId: tracker.packageName || tracker.name || tracker.trackerId,
        temperature: parseFloat(tracker.temperature?.toString().split(' ')[0] || '0') || 0,
        humidity: parseFloat(tracker.humidity?.toString().split(' ')[0] || '0') || 0,
        battery: parseFloat(tracker.battery?.toString().split(' ')[0] || '0') || 0,
      }
    }),
  ]

  if (loading && !trackData) {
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
              <div className={styles.mapSkeleton} />
            </div>
            <div className={styles.alertRow}>
              <div className={styles.skeletonBlock} style={{ width: 70, height: 16 }} />
              <div className={styles.skeletonBlock} style={{ width: 220, height: 36, borderRadius: 12, marginLeft: 'auto' }} />
            </div>
          </div>

          <div className={`${styles.card} ${styles.monitorCard}`}>
            <div className={styles.monitorHeader + ' p-3'}>
              <div className={styles.skeletonBlock} style={{ width: 170, height: 18 }} />
              <div className={styles.skeletonBlock} style={{ width: 130, height: 14 }} />
            </div>

            <div className={styles.trackerList}>
              {[0, 1, 2].map((i) => (
                <div key={i} className={styles.skeletonBlock} style={{ height: 44, borderRadius: 10 }} />
              ))}
            </div>

            <div className={styles.chartSection}>
              <div className={styles.skeletonBlock} style={{ width: '100%', height: '100%', borderRadius: 10 }} />
            </div>

            <div className={styles.statsRow}>
              {[0, 1, 2].map((i) => (
                <div key={i} className={styles.statItem}>
                  <div className={styles.skeletonBlock} style={{ width: 70, height: 11, marginBottom: 6 }} />
                  <div className={styles.skeletonBlock} style={{ width: 50, height: 15 }} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={`${styles.card} ${styles.tableCard}`}>
          <div className={styles.tableHeader}>
            <span>Box</span>
            <span>Cargo Temperature</span>
            <span>Humidity</span>
            <span>Last Update</span>
            <span>Cargo Alert</span>
          </div>
          {[0, 1, 2, 3, 4].map((rowIdx) => (
            <div key={rowIdx} className={styles.tableRow}>
              {[0, 1, 2, 3, 4].map((colIdx) => (
                <div key={colIdx} className={styles.skeletonBlock} style={{ height: 13, width: '75%' }} />
              ))}
            </div>
          ))}
        </div>
      </div>
    )
  }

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
              <input
                type='number'
                placeholder='Max'
                value={MaxTemp}
                onChange={(e) => setMaxTemp(e.target.value)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  width: '60px',
                  textAlign: 'center',
                  fontSize: '14px',
                }}
              />
              <span className={styles.alertDivider} />
              <input
                type='number'
                placeholder='Min'
                value={MinTemp}
                onChange={(e) => setMinTemp(e.target.value)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  width: '60px',
                  textAlign: 'center',
                  fontSize: '14px',
                }}
              />
              <button
                onClick={SetAlertHandler}
                disabled={isLoading}
                style={{
                  marginLeft: '8px',
                  padding: '4px 8px',
                  fontSize: '12px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                }}
              >
                {isLoading ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>

        <div className={`${styles.card} ${styles.monitorCard}`}>
          <div className={styles.monitorHeader + ' p-3'}>
            <div className={styles.monitorTitle}>Temperature Monitor</div>
            <div className={styles.monitorTimestamp}>
              {LastTransmittedData || 'No data'}
              {LastBatteryData?.battery &&
                ` | ${LastBatteryData.battery}% Battery`}
            </div>
          </div>

          <div className={styles.trackerList}>
            {displayTrackers.map((tracker, idx) => {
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
                    onChange={() => handleTrackerChange(tracker.id)}
                  />
                  <span className={styles.trackerId}>{tracker.displayId}</span>
                  <span className={styles.trackerTemp}>
                    {tracker?.temperature != null && !Number.isNaN(Number(tracker.temperature))
                      ? Number(tracker.temperature).toFixed(1)
                      : '—'}{' '}
                    °C
                  </span>
                  <span className={styles.trackerHum}>
                    {tracker?.humidity != null && !Number.isNaN(Number(tracker.humidity))
                      ? Number(tracker.humidity).toFixed(1)
                      : '—'}
                    %
                  </span>
                  <span className={styles.trackerBattery}>
                    {tracker?.battery != null && !Number.isNaN(Number(tracker.battery))
                      ? Number(tracker.battery).toFixed(0)
                      : '—'}
                    % Battery
                  </span>
                </label>
              )
            })}
          </div>

          <div className={styles.chartSection}>
            {chartData.data.length > 0 ? (
              <ResponsiveContainer width='100%' height={220}>
                <AreaChart
                  data={chartData.data}
                  margin={{ top: 8, right: 16, bottom: 8, left: 4 }}
                >
                  <defs>
                    <linearGradient
                      id='tempAreaGradient'
                      x1='0'
                      y1='0'
                      x2='0'
                      y2='1'
                    >
                      <stop offset='0%' stopColor='rgba(230,230,230,1)' />
                      <stop offset='100%' stopColor='rgba(255,255,255,0)' />
                    </linearGradient>
                    <linearGradient
                      id='tempLineGradient'
                      x1='0'
                      y1='1'
                      x2='1'
                      y2='0'
                    >
                      <stop offset='32.44%' stopColor='#369AFD' />
                      <stop offset='90.75%' stopColor='#FA9E70' />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey='time'
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#555', fontSize: 12 }}
                    interval='preserveStartEnd'
                    padding={{ left: 0, right: 0 }}
                    tickMargin={8}
                    height={30}
                    minTickGap={24}
                  />
                  <YAxis
                    domain={[
                      Math.floor(minTempValue) - 2,
                      Math.ceil(maxTempValue) + 2,
                    ]}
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
            ) : (
              <div
                style={{
                  height: '220px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#999',
                }}
              >
                No temperature data available
              </div>
            )}
          </div>

          <div className={styles.statsRow}>
            <div className={styles.statItem}>
              <div className={styles.statLabel}>Cargo alert</div>
              <div className={styles.statValue}>{alertCount || 0}</div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statLabel}>Maximum</div>
              <div className={styles.statValue}>
                {maxTempRecord?.temp || maxTempValue.toFixed(2)} °C
              </div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statLabel}>Minimum</div>
              <div className={styles.statValue}>
                {minTempRecord?.temp || minTempValue.toFixed(2)} °C
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={`${styles.card} ${styles.tableCard}`}>
        <div className={styles.tableHeader}>
          <span>Box</span>
          <span>Cargo Temperature</span>
          <span>Humidity</span>
          <span>Last Update</span>
          <span>Cargo Alert</span>
        </div>
        {combinedRecords.length > 0 ? (
          combinedRecords
            .sort(
              (a: any, b: any) =>
                new Date(b.timeStamp).getTime() -
                new Date(a.timeStamp).getTime()
            )
            .slice(0, 10)
            .map((record: any, idx: number) => {
              const tempValue =
                typeof record.temp === 'string'
                  ? record.temp
                  : `${record.temp} °C`
              return (
                <div key={idx} className={styles.tableRow}>
                  <span className={styles.boxId}>{selectedBoxLabel}</span>
                  <span className={styles.trackerInfo}>{tempValue}</span>
                  <span className={styles.tempInfo}>
                    <svg
                      className={styles.humidityIcon}
                      width='12'
                      height='14'
                      viewBox='0 0 12 14'
                      fill='none'
                      xmlns='http://www.w3.org/2000/svg'
                    >
                      <path
                        d='M6 1C6 1 8 3.5 8 6C8 7.65685 6.65685 9 5 9C3.34315 9 2 7.65685 2 6C2 3.5 4 1 6 1Z'
                        stroke='#4b5563'
                        strokeWidth='1.2'
                        fill='#4b5563'
                        fillOpacity='0.3'
                      />
                      <path
                        d='M6 9V13'
                        stroke='#4b5563'
                        strokeWidth='1.2'
                        strokeLinecap='round'
                      />
                    </svg>
                    <span>
                      {record.humidity
                        ? Number(record.humidity).toFixed(2)
                        : 'N/A'}{' '}
                      %
                    </span>
                  </span>
                  <span className={styles.timeInfo}>
                    {moment(record.timeStamp).format('MM/DD/YY HH:mm:ss')}
                  </span>
                  <span className={styles.statusCell}>
                    <span className={styles.alertText}>
                      {record.alert ? 'Yes' : 'No'}
                    </span>
                    <span className={styles.statusBadge}>Active</span>
                  </span>
                </div>
              )
            })
        ) : (
          <div
            className={styles.tableRow}
            style={{ padding: '2rem' }}
          >
            <span style={{ gridColumn: '1 / -1', textAlign: 'center' }}>
              No records found
            </span>
          </div>
        )}
      </div>
    </div>
  )
}