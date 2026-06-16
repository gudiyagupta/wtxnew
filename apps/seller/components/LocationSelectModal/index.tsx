'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

export interface LocationState {
  label: string;
  countryCode: string;
  countryName?: string;
  state: string;
  city?: string;
  postalCode?: string;
  searchText?: string;
  lat?: number;
  lon?: number;
}

interface LocationSelectModalProps {
  open: boolean;
  currentLocation: LocationState | null;
  onApply: (location: LocationState) => void;
  onClose: () => void;
}

const LOCATION_HISTORY_KEY = 'rfq_location_history';
const MAX_RECENT_LOCATIONS = 5;

const readLocationHistory = (): LocationState[] => {
  if (typeof window === 'undefined') return [];

  try {
    const stored = window.localStorage.getItem(LOCATION_HISTORY_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed.slice(0, MAX_RECENT_LOCATIONS) : [];
  } catch {
    return [];
  }
};

const writeLocationHistory = (location: LocationState): LocationState[] => {
  const current = readLocationHistory();
  const next = [
    location,
    ...current.filter((item) => item.label !== location.label),
  ].slice(0, MAX_RECENT_LOCATIONS);

  window.localStorage.setItem(LOCATION_HISTORY_KEY, JSON.stringify(next));
  return next;
};

const formatCoordinateLabel = (lat: number, lon: number, fallback?: LocationState | null) => {
  if (fallback?.countryName || fallback?.countryCode || fallback?.state) {
    return [fallback.state, fallback.countryName || fallback.countryCode].filter(Boolean).join(', ');
  }

  return `Detected location (${lat.toFixed(4)}, ${lon.toFixed(4)})`;
};

const findPlaceComponent = (components: any[] = [], type: string) =>
  components.find((component) => component?.types?.includes(type));

const parseGooglePlaceLocation = (place: any): LocationState | null => {
  const components = Array.isArray(place?.address_components)
    ? place.address_components
    : [];
  if (!components.length) return null;

  const country = findPlaceComponent(components, 'country');
  const state = findPlaceComponent(components, 'administrative_area_level_1');
  const city =
    findPlaceComponent(components, 'locality') ||
    findPlaceComponent(components, 'postal_town') ||
    findPlaceComponent(components, 'administrative_area_level_2') ||
    findPlaceComponent(components, 'sublocality') ||
    findPlaceComponent(components, 'sublocality_level_1');
  const postalCode = findPlaceComponent(components, 'postal_code');
  const location = place?.geometry?.location;
  const lat = typeof location?.lat === 'function' ? location.lat() : undefined;
  const lon = typeof location?.lng === 'function' ? location.lng() : undefined;
  const label =
    place?.formatted_address ||
    [city?.long_name, state?.long_name, country?.long_name]
      .filter(Boolean)
      .join(', ');

  if (!label) return null;

  return {
    label,
    countryCode: country?.short_name || '',
    countryName: country?.long_name,
    state: state?.long_name || '',
    city: city?.long_name,
    postalCode: postalCode?.long_name,
    lat,
    lon,
  };
};

const LocationSelectModal = ({
  open,
  currentLocation,
  onApply,
  onClose,
}: LocationSelectModalProps) => {
  const [history, setHistory] = useState<LocationState[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<LocationState | null>(currentLocation);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;

    setHistory(readLocationHistory());
    setSelectedLocation(currentLocation);
    setSearchTerm('');
    setError('');
  }, [currentLocation, open]);

  useEffect(() => {
    if (!open) return;

    let cleanupAutocomplete: (() => void) | null = null;
    let initialized = false;

    const initializeAutocomplete = () => {
      if (initialized || typeof window === 'undefined') return false;

      const googleMaps = (window as any).google?.maps;
      const input = searchInputRef.current;
      if (!googleMaps?.places || !input) return false;

      const autocomplete = new googleMaps.places.Autocomplete(input, {
        fields: ['address_components', 'formatted_address', 'geometry', 'name'],
      });

      const listener = autocomplete.addListener('place_changed', () => {
        const parsedLocation = parseGooglePlaceLocation(autocomplete.getPlace());
        if (!parsedLocation) {
          setError('Select a suggested location or continue with manual text search.');
          return;
        }

        setError('');
        setSelectedLocation(parsedLocation);
        setSearchTerm(parsedLocation.label);
      });

      cleanupAutocomplete = () => listener?.remove?.();
      initialized = true;
      return true;
    };

    if (initializeAutocomplete()) {
      return () => cleanupAutocomplete?.();
    }

    const interval = window.setInterval(() => {
      if (initializeAutocomplete()) {
        window.clearInterval(interval);
      }
    }, 100);
    const timeout = window.setTimeout(() => {
      window.clearInterval(interval);
    }, 5000);

    return () => {
      cleanupAutocomplete?.();
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [open]);

  const matchingHistory = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return history;

    return history.filter((item) => (
      (item.label || '').toLowerCase().includes(query)
      || (item.countryCode || '').toLowerCase().includes(query)
      || (item.countryName || '').toLowerCase().includes(query)
      || (item.state || '').toLowerCase().includes(query)
      || (item.city || '').toLowerCase().includes(query)
      || (item.postalCode || '').toLowerCase().includes(query)
      || (item.searchText || '').toLowerCase().includes(query)
    ));
  }, [history, searchTerm]);

  if (!open) return null;

  const applyLocation = (location: LocationState) => {
    const nextHistory = writeLocationHistory(location);
    setHistory(nextHistory);
    onApply(location);
  };

  const handleDetectLocation = () => {
    if (!navigator?.geolocation) {
      setError('Location detection is not supported by this browser.');
      return;
    }

    setIsDetecting(true);
    setError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!currentLocation?.countryCode && !currentLocation?.countryName && !currentLocation?.state) {
          setIsDetecting(false);
          setError('Your seller country or state is required before using detected location.');
          return;
        }

        const detectedLocation: LocationState = {
          label: formatCoordinateLabel(
            position.coords.latitude,
            position.coords.longitude,
            currentLocation
          ),
          countryCode: currentLocation?.countryCode || '',
          countryName: currentLocation?.countryName,
          state: currentLocation?.state || '',
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        };

        setIsDetecting(false);
        applyLocation(detectedLocation);
      },
      () => {
        setIsDetecting(false);
        setError('Unable to detect your location. Please select a recent location or country filter.');
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const handleApply = () => {
    if (!selectedLocation) {
      const manualSearch = searchTerm.trim();
      if (manualSearch) {
        applyLocation({
          label: manualSearch,
          countryCode: '',
          state: '',
          searchText: manualSearch,
        });
        return;
      }

      setError('Select a location before applying.');
      return;
    }

    if (
      selectedLocation.lat != null
      && selectedLocation.lon != null
      && !selectedLocation.countryCode
      && !selectedLocation.countryName
      && !selectedLocation.state
    ) {
      setError('Your seller country or state is required before using detected location.');
      return;
    }

    applyLocation(selectedLocation);
  };

  return (
    <div
      className="modal show d-block"
      role="dialog"
      aria-modal="true"
      aria-labelledby="locationSelectTitle"
      style={{ background: 'rgba(15, 23, 42, 0.45)' }}
    >
      <div className="modal-dialog modal-dialog-centered" role="document">
        <div
          className="modal-content border-0"
          style={{ borderRadius: '18px', boxShadow: '0 24px 60px rgba(15, 23, 42, 0.22)' }}
        >
          <div className="modal-body p-4">
            <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
              <div>
                <h5 id="locationSelectTitle" className="mb-1 fw-bold" style={{ color: '#183B59' }}>
                  Select Your Location
                </h5>
                <p className="mb-0 small text-muted">
                  RFQs will be filtered based on your location
                </p>
              </div>
              <button
                type="button"
                className="btn-close"
                onClick={onClose}
                aria-label="Close location modal"
              />
            </div>

            <button
              type="button"
              className="btn w-100 text-white fw-semibold py-2 mb-3"
              style={{ background: '#20A464', borderRadius: '12px' }}
              onClick={handleDetectLocation}
              disabled={isDetecting}
            >
              {isDetecting ? 'Detecting Location...' : 'Auto Detect Location'}
            </button>

            <div className="d-flex align-items-center gap-2 my-3">
              <span className="flex-grow-1 border-top" />
              <span className="small text-muted">or search manually</span>
              <span className="flex-grow-1 border-top" />
            </div>

            <div className="input-group mb-2">
              <span className="input-group-text bg-white border-end-0">
                <i className="fa fa-search text-muted" />
              </span>
              <input
                ref={searchInputRef}
                type="text"
                className="form-control border-start-0"
                placeholder="Enter city or pincode"
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setSelectedLocation(null);
                }}
              />
            </div>
            {searchTerm && matchingHistory.length === 0 && (
              <p className="small text-muted mb-3">
                Press Apply Location to filter RFQs by this city, state, country, address, or pincode.
              </p>
            )}

            <div className="mt-3">
              <p className="small fw-bold text-muted mb-2">RECENTLY USED</p>
              {matchingHistory.length > 0 ? (
                <div className="d-flex flex-column gap-2">
                  {matchingHistory.map((location) => {
                    const isActive = selectedLocation?.label === location.label;

                    return (
                      <button
                        type="button"
                        key={`${location.label}-${location.countryCode}`}
                        className="btn text-start d-flex align-items-center justify-content-between"
                        style={{
                          border: isActive ? '1px solid #20A464' : '1px solid #e2e8f0',
                          borderRadius: '12px',
                          background: isActive ? '#f0fdf4' : '#ffffff',
                        }}
                        onClick={() => setSelectedLocation(location)}
                      >
                        <span>
                          <span className="d-block fw-semibold" style={{ color: '#183B59' }}>
                            {location.label}
                          </span>
                          <span className="small text-muted">
                            {[location.state, location.countryName || location.countryCode].filter(Boolean).join(', ')}
                          </span>
                        </span>
                        {isActive && (
                          <span
                            aria-label="Selected location"
                            style={{
                              width: '10px',
                              height: '10px',
                              borderRadius: '999px',
                              background: '#20A464',
                            }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div
                  className="small text-muted text-center py-3"
                  style={{ border: '1px dashed #cbd5e1', borderRadius: '12px' }}
                >
                  No recent locations yet.
                </div>
              )}
            </div>

            {error && <div className="alert alert-warning small mt-3 mb-0">{error}</div>}
          </div>

          <div className="modal-footer border-0 px-4 pb-4 pt-0">
            <button type="button" className="btn btn-light px-4" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className="btn text-white px-4"
              style={{ background: '#20A464' }}
              onClick={handleApply}
            >
              Apply Location
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationSelectModal;
