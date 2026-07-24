'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GoogleMap, Marker, Polyline } from '@react-google-maps/api';
import { X, LocateFixed, MapPinOff } from 'lucide-react';

type LatLng = { lat: number; lng: number };

// Self-contained inline vehicle marker (no external asset / CDN), picked by the
// order's transportedBy mode. Mirrors the reference active-order track page.
const svgToDataUrl = (svgBody: string) =>
  `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="18" fill="#0d63f3" stroke="#ffffff" stroke-width="3"/>
      ${svgBody}
    </svg>`
  )}`;

const TRUCK_ICON_URL = svgToDataUrl(`
  <g fill="#ffffff">
    <rect x="8" y="14" width="15" height="10" rx="1.2"/>
    <path d="M23 17h5.5l3.5 4v3h-9z"/>
    <circle cx="14" cy="25.5" r="2.4" fill="#0d63f3" stroke="#ffffff" stroke-width="1.3"/>
    <circle cx="27" cy="25.5" r="2.4" fill="#0d63f3" stroke="#ffffff" stroke-width="1.3"/>
  </g>
`);

const PLANE_ICON_URL = svgToDataUrl(`
  <path fill="#ffffff" d="M20 6l2 9 9 4-9 1.3v6.7l3 3v2l-5-1.6-5 1.6v-2l3-3v-6.7l-9-1.3 9-4z"/>
`);

const SHIP_ICON_URL = svgToDataUrl(`
  <g fill="#ffffff">
    <path d="M10 25l2-7h16l2 7a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2z"/>
    <rect x="18.5" y="12" width="2" height="7"/>
    <path d="M20.5 13l6 4-6 1.2z"/>
  </g>
`);

const TRAIN_ICON_URL = svgToDataUrl(`
  <g fill="#ffffff">
    <rect x="12" y="11" width="16" height="14" rx="3"/>
    <rect x="15" y="14" width="4" height="4" fill="#0d63f3"/>
    <rect x="21" y="14" width="4" height="4" fill="#0d63f3"/>
    <circle cx="16" cy="27" r="1.6"/>
    <circle cx="24" cy="27" r="1.6"/>
  </g>
`);

const TRANSPORT_ICON_BY_MODE: Record<string, string> = {
  road: TRUCK_ICON_URL,
  air: PLANE_ICON_URL,
  sea: SHIP_ICON_URL,
  rail: TRAIN_ICON_URL,
};

interface FullRouteMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoaded: boolean;
  // Live current vehicle position (last live-location point). Null when none yet.
  currentPoint: LatLng | null;
  // Pickup / farm location (green). Null when unavailable.
  pickupPoint: LatLng | null;
  // Real destination coords when the order already carries them (preferred).
  destinationCoords: LatLng | null;
  // Fallback destination text to geocode when coords are absent.
  destinationAddressText: string;
  transportedBy?: string;
}

const mapContainerStyle = { width: '100%', height: '100%' };

const FullRouteMapModal: React.FC<FullRouteMapModalProps> = ({
  isOpen,
  onClose,
  isLoaded,
  currentPoint,
  pickupPoint,
  destinationCoords,
  destinationAddressText,
  transportedBy,
}) => {
  const mapRef = useRef<google.maps.Map | null>(null);
  const [mapReady, setMapReady] = useState<boolean>(false);
  const didFitRef = useRef<boolean>(false);
  const [geocodedDestination, setGeocodedDestination] = useState<LatLng | null>(
    null
  );
  const [isGeocoding, setIsGeocoding] = useState<boolean>(false);

  const vehicleIconUrl =
    TRANSPORT_ICON_BY_MODE[(transportedBy || '').toLowerCase()] ||
    TRUCK_ICON_URL;

  // Resolve destination once: prefer real coords, else geocode the address text.
  // Treat (0,0)/null/NaN as "no usable location" — never a guessed pin.
  useEffect(() => {
    if (!isOpen) return;
    if (!isLoaded || destinationCoords || !destinationAddressText.trim()) {
      setGeocodedDestination(null);
      setIsGeocoding(false);
      return;
    }
    let cancelled = false;
    setIsGeocoding(true);
    new google.maps.Geocoder()
      .geocode({ address: destinationAddressText })
      .then((result) => {
        if (cancelled) return;
        const location = result.results?.[0]?.geometry?.location;
        setGeocodedDestination(
          location ? { lat: location.lat(), lng: location.lng() } : null
        );
      })
      .catch((error) => {
        console.error('Error geocoding delivery address:', error);
        if (!cancelled) setGeocodedDestination(null);
      })
      .finally(() => {
        if (!cancelled) setIsGeocoding(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, isLoaded, destinationCoords, destinationAddressText]);

  const destinationPoint = destinationCoords || geocodedDestination;

  const focusPoints = useMemo<LatLng[]>(() => {
    const pts: LatLng[] = [];
    if (pickupPoint) pts.push(pickupPoint);
    if (destinationPoint) pts.push(destinationPoint);
    if (currentPoint) pts.push(currentPoint);
    return pts;
  }, [pickupPoint, destinationPoint, currentPoint]);

  const fitCamera = () => {
    const map = mapRef.current;
    if (!map || focusPoints.length === 0) return;
    if (focusPoints.length === 1) {
      map.setCenter(focusPoints[0]);
      map.setZoom(13);
      return;
    }
    const bounds = new google.maps.LatLngBounds();
    focusPoints.forEach((p) => bounds.extend(p));
    map.fitBounds(bounds, 60);
  };

  // Reset the "already fitted" guard each time the modal reopens.
  useEffect(() => {
    if (!isOpen) didFitRef.current = false;
  }, [isOpen]);

  // Fit the camera exactly once — after the map is ready and geocoding has
  // settled. Keyed only on stable booleans (never on the point objects, which
  // the parent recreates every render), so live location updates never yank
  // the user's pan/zoom. The recenter button re-fits on demand.
  useEffect(() => {
    if (!isOpen || !mapReady || isGeocoding || didFitRef.current) return;
    fitCamera();
    didFitRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, mapReady, isGeocoding]);

  if (!isOpen) return null;

  const initialCenter =
    destinationPoint || currentPoint || pickupPoint || { lat: 0, lng: 0 };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        background: '#fff',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '14px 18px',
          borderBottom: '1px solid #eee',
          background: '#fff',
        }}
      >
        <button
          onClick={onClose}
          aria-label="Close full route"
          style={{
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            padding: 4,
          }}
        >
          <X size={22} color="#333" />
        </button>
        <h5 className="m-0" style={{ fontWeight: 600 }}>
          Full Route
        </h5>
      </div>

      {/* Map area */}
      <div style={{ position: 'relative', flex: 1 }}>
        {isLoaded && (
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={initialCenter}
            zoom={12}
            onLoad={(map) => {
              mapRef.current = map;
              setMapReady(true);
            }}
            onUnmount={() => {
              mapRef.current = null;
              setMapReady(false);
            }}
            options={{
              streetViewControl: false,
              mapTypeControl: false,
            }}
          >
            {pickupPoint && (
              <Marker
                position={pickupPoint}
                title="Pickup"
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
            {destinationPoint && (
              <Marker
                position={destinationPoint}
                title="Destination"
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
            {currentPoint && (
              <Marker
                position={currentPoint}
                title={`Current location${
                  transportedBy ? ` (${transportedBy})` : ''
                }`}
                icon={{
                  url: vehicleIconUrl,
                  scaledSize: new google.maps.Size(40, 40),
                  anchor: new google.maps.Point(20, 20),
                }}
              />
            )}
            {(currentPoint || pickupPoint) && destinationPoint && (
              <Polyline
                path={[(currentPoint || pickupPoint)!, destinationPoint]}
                options={{
                  strokeColor: '#0d63f3',
                  strokeOpacity: 0.9,
                  strokeWeight: 4,
                }}
              />
            )}
          </GoogleMap>
        )}

        {/* Loading state while geocoding the destination */}
        {(!isLoaded || isGeocoding) && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <i className="fa fa-spinner fa-spin" style={{ fontSize: 28 }} />
          </div>
        )}

        {/* Destination-not-found card */}
        {isLoaded && !isGeocoding && !destinationPoint && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                margin: '0 32px',
                padding: '20px',
                background: '#fff',
                borderRadius: 12,
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 12,
                maxWidth: 320,
                textAlign: 'center',
              }}
            >
              <MapPinOff size={40} color="#6b7280" />
              <span style={{ color: '#374151' }}>
                Couldn&apos;t locate the destination on the map.
              </span>
            </div>
          </div>
        )}

        {/* Recenter button */}
        {isLoaded && !isGeocoding && focusPoints.length > 0 && (
          <button
            onClick={fitCamera}
            aria-label="Recenter map"
            style={{
              position: 'absolute',
              bottom: 24,
              right: 24,
              width: 44,
              height: 44,
              borderRadius: '50%',
              border: 'none',
              background: '#fff',
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <LocateFixed size={22} color="#0d63f3" />
          </button>
        )}
      </div>
    </div>
  );
};

export default FullRouteMapModal;
