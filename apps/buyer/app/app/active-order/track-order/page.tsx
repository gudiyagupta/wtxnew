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
import { useMutation } from '@apollo/client'
import { SET_TEMPERATURE_ALERT } from 'apps/buyer/graphql/queries'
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

export default function TrackOrderPage() {
  const searchParams = useSearchParams()
  const pathName = usePathname()
  const orderId = searchParams?.get('id') || ''
  const token = Cookies.get('accessToken')
  
  // Socket hook initialization
  useSocketHook(pathName || '')

  // Inject map marker animation styles into DOM (Leaflet renders outside React)
  useEffect(() => {
    const styleId = 'wtx-track-map-styles'
    if (document.getElementById(styleId)) return
    const style = document.createElement('style')
    style.id = styleId
    style.textContent = `
      @keyframes wtxMarkerPulse {
        0%   { box-shadow: 0 0 0 0 rgba(13,99,243,0.55); transform: scale(1); }
        70%  { box-shadow: 0 0 0 11px rgba(13,99,243,0); transform: scale(1.12); }
        100% { box-shadow: 0 0 0 0 rgba(13,99,243,0);  transform: scale(1); }
      }
      @keyframes wtxStartPulse {
        0%   { box-shadow: 0 0 0 0 rgba(34,197,94,0.55); }
        70%  { box-shadow: 0 0 0 9px rgba(34,197,94,0); }
        100% { box-shadow: 0 0 0 0 rgba(34,197,94,0); }
      }
      .track-current-marker {
        width: 16px; height: 16px;
        background: #0d63f3;
        border: 2.5px solid #fff;
        border-radius: 50%;
        animation: wtxMarkerPulse 1.8s ease-out infinite;
        box-shadow: 0 0 0 0 rgba(13,99,243,0.55);
      }
      .track-start-marker {
        width: 12px; height: 12px;
        background: #22c55e;
        border: 2px solid #fff;
        border-radius: 50%;
        animation: wtxStartPulse 2.2s ease-out infinite;
        box-shadow: 0 0 0 0 rgba(34,197,94,0.55);
      }
    `
    document.head.appendChild(style)
    return () => { document.getElementById(styleId)?.remove() }
  }, [])

  // State management
  const [trackerList, setTrackerList] = useState<any[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [trackData, setTrackData] = useState<any>(null)
  const [trackDataId, setTrackDataId] = useState('AllSummary')
  const [selectedTrackerId, setSelectedTrackerId] = useState<string>('AllSummary')
  const [MaxTemp, setMaxTemp] = useState('')
  const [MinTemp, setMinTemp] = useState('')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [mapLoaded, setMapLoaded] = useState<boolean>(false)
  const [setAlert] = useMutation(SET_TEMPERATURE_ALERT)

  // Map refs
  const mapInstanceRef = useRef<any>(null)
  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const vehicleMarkerRef = useRef<any>(null)
  const routePolylineRef = useRef<any>(null)
  const markersRef = useRef<any[]>([])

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
        // Set first tracker as selected if available
        if (result.data.length > 0 && selectedTrackerId === 'AllSummary') {
          // Keep AllSummary as default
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
  const hasLiveLocation = liveLocationData.length > 0
  const farmLocation = trackData?.farmLocation

  const sortedLocations = [...liveLocationData].sort((a: any, b: any) => {
    const timeA = a.timeStamp ? new Date(a.timeStamp).getTime() : 0
    const timeB = b.timeStamp ? new Date(b.timeStamp).getTime() : 0
    return timeA - timeB
  })

  // Use live location if available, otherwise use farm location
  const mapLatLngs = useMemo(() => {
    if (hasLiveLocation && sortedLocations.length > 0) {
      return sortedLocations.map((loc) => [
        parseFloat(loc?.lat?.toString()),
        parseFloat(loc?.lan?.toString()),
      ]) as [number, number][]
    } else if (farmLocation && farmLocation.lat && farmLocation.lan) {
      // Use farm location when no live location
      return [
        [
          parseFloat(farmLocation.lat?.toString()),
          parseFloat(farmLocation.lan?.toString()),
        ],
      ] as [number, number][]
    }
    // Default fallback
    return [[54.691, 25.28]] as [number, number][]
  }, [hasLiveLocation, sortedLocations, farmLocation])

  const vehicleIcon = useMemo(() => {
    if (typeof window === 'undefined') return null
    const L = (window as any).L
    return L?.icon
      ? L.icon({
          iconUrl: 'https://cdn-icons-png.flaticon.com/512/744/744465.png',
          iconSize: [40, 40],
          iconAnchor: [20, 20]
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

  // Update map with location data
  const updateMapWithLocations = useCallback(() => {
    if (!mapInstanceRef.current) return
    const L = (window as any).L
    if (!L) return

    // Clear existing markers and polyline
    markersRef.current.forEach((marker) => marker.remove())
    markersRef.current = []
    if (routePolylineRef.current) {
      routePolylineRef.current.remove()
      routePolylineRef.current = null
    }

    // If we have live location data, show route
    if (hasLiveLocation && mapLatLngs.length > 1) {
      // Add polyline for route
      routePolylineRef.current = L.polyline(mapLatLngs, {
        color: '#0d63f3',
        weight: 4,
        opacity: 0.85
      }).addTo(mapInstanceRef.current)
      mapInstanceRef.current.fitBounds(routePolylineRef.current.getBounds(), {
        padding: [30, 30]
      })

      // Animate route draw via SVG stroke-dashoffset
      const pathEl = (routePolylineRef.current as any)?._path
      if (pathEl && typeof pathEl.getTotalLength === 'function') {
        const len = pathEl.getTotalLength()
        pathEl.style.strokeDasharray = `${len}`
        pathEl.style.strokeDashoffset = `${len}`
        requestAnimationFrame(() => {
          pathEl.style.transition = 'stroke-dashoffset 1.4s ease-in-out'
          pathEl.style.strokeDashoffset = '0'
        })
      }

      // Pulsing start marker
      const startIcon = L.divIcon({
        className: '',
        html: '<div class="track-start-marker"></div>',
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      })
      const startMarker = L.marker(mapLatLngs[0], { icon: startIcon })
        .addTo(mapInstanceRef.current)
        .bindPopup('Start Point')
      markersRef.current.push(startMarker)

      // Pulsing current location marker
      const currentIcon = L.divIcon({
        className: '',
        html: '<div class="track-current-marker"></div>',
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      })
      const endMarker = L.marker(mapLatLngs[mapLatLngs.length - 1], { icon: currentIcon })
        .addTo(mapInstanceRef.current)
        .bindPopup('Current Location')
      markersRef.current.push(endMarker)

      // Smooth vehicle marker movement
      const destLatLng = mapLatLngs[mapLatLngs.length - 1]
      if (vehicleMarkerRef.current) {
        const from = vehicleMarkerRef.current.getLatLng()
        const duration = 700
        const startTime = performance.now()
        const tick = (now: number) => {
          const t = Math.min((now - startTime) / duration, 1)
          const ease = 1 - Math.pow(1 - t, 3)
          vehicleMarkerRef.current?.setLatLng([
            from.lat + (destLatLng[0] - from.lat) * ease,
            from.lng + (destLatLng[1] - from.lng) * ease,
          ])
          if (t < 1) requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      } else {
        vehicleMarkerRef.current = L.marker(destLatLng, {
          icon: vehicleIcon || undefined
        }).addTo(mapInstanceRef.current)
      }
    } else if (mapLatLngs.length > 0) {
      // Show farm location or single point
      const center = mapLatLngs[0]
      mapInstanceRef.current.setView(center, 12)

      // Create marker for farm location or single live location point
      const singleIcon = L.divIcon({
        className: '',
        html: `<div class="${hasLiveLocation ? 'track-current-marker' : 'track-start-marker'}"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      })
      const locationMarker = L.marker(center, { icon: singleIcon })
        .addTo(mapInstanceRef.current)
        .bindPopup(
          hasLiveLocation
            ? 'Location'
            : farmLocation
            ? `Farm Location (${farmLocation.lat}, ${farmLocation.lan})`
            : 'Location'
        )
      markersRef.current.push(locationMarker)

      // Add vehicle marker only if it's a live location
      if (hasLiveLocation) {
        if (vehicleMarkerRef.current) {
          vehicleMarkerRef.current.setLatLng(center)
        } else {
          vehicleMarkerRef.current = L.marker(center, {
            icon: vehicleIcon || undefined
          }).addTo(mapInstanceRef.current)
        }
      } else {
        // Remove vehicle marker if showing farm location
        if (vehicleMarkerRef.current) {
          vehicleMarkerRef.current.remove()
          vehicleMarkerRef.current = null
        }
      }
    } else {
      // Default view if no location data - always show something
      const defaultCenter: [number, number] = farmLocation && farmLocation.lat && farmLocation.lan
        ? [
            parseFloat(farmLocation.lat.toString()),
            parseFloat(farmLocation.lan.toString()),
          ]
        : [54.691, 25.28]
      
      mapInstanceRef.current.setView(defaultCenter, farmLocation ? 12 : 10)
      
      // Add a default marker if we have farm location
      if (farmLocation && farmLocation.lat && farmLocation.lan) {
        const farmIcon = L.divIcon({
          className: '',
          html: '<div class="track-start-marker"></div>',
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        })
        const defaultMarker = L.marker(defaultCenter, { icon: farmIcon })
          .addTo(mapInstanceRef.current)
          .bindPopup(`Farm Location (${farmLocation.lat}, ${farmLocation.lan})`)
        markersRef.current.push(defaultMarker)
      }
    }
  }, [mapLatLngs, hasLiveLocation, farmLocation, vehicleIcon])

  // Initialize map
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

      // Invalidate size to ensure map renders properly
      setTimeout(() => {
        if (!isMounted || !mapInstanceRef.current) return
        mapInstanceRef.current.invalidateSize()
        updateMapWithLocations()
        setMapLoaded(true)
      }, 300)
    }).catch(error => {
      console.error('Error loading Leaflet:', error)
    })

    return () => {
      isMounted = false
      if (mapInstanceRef.current) {
        try {
          ;(mapInstanceRef.current as any).remove()
        } catch (error) {
          console.warn('Error removing map:', error)
        }
        mapInstanceRef.current = null
      }
      vehicleMarkerRef.current = null
      markersRef.current = []
      routePolylineRef.current = null
    }
  }, [loadLeaflet, updateMapWithLocations])

  // Update map when location data changes or trackData loads
  useEffect(() => {
    if (mapInstanceRef.current) {
      // Invalidate size first, then update locations
      const timer = setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize()
          updateMapWithLocations()
        }
      }, 150)
      return () => clearTimeout(timer)
    }
  }, [mapLatLngs, trackData?.liveLocation, trackData?.farmLocation, updateMapWithLocations])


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
      // This would need individual tracker data, for now use summary
      return {
        id: tracker.trackerId,
        displayId: tracker.name || tracker.trackerId,
        temperature: 0,
        humidity: 0,
        battery: 0,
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
        <div style={{ padding: '2rem', textAlign: 'center' }}>
          Loading...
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
            {!mapLoaded && <div className={styles.mapSkeleton} />}
            <div
              ref={mapContainerRef}
              className={`${styles.map} ${mapLoaded ? styles.mapVisible : ''}`}
            />
            {mapLoaded && hasLiveLocation && (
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
                    interval={0}
                    padding={{ left: 0, right: 0 }}
                    tickMargin={8}
                    height={30}
                    minTickGap={0}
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
          <span>Time Stamp</span>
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
                  <span className={styles.boxId}>
                    {moment(record.timeStamp).format('MM/DD/YY HH:mm:ss')}
                  </span>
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
            style={{ textAlign: 'center', padding: '2rem' }}
          >
            No records found
          </div>
        )}
      </div>
    </div>
  )
}