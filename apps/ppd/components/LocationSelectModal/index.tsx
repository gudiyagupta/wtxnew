'use client';

import { useEffect, useMemo, useState } from 'react';
import PlacesAutocomplete, {
  geocodeByPlaceId,
} from 'react-places-autocomplete';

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
  onReset?: () => void;
  apiRecentLocations?: LocationState[];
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

const formatCoordinateLabel = (
  lat: number,
  lon: number,
  fallback?: LocationState | null
) => {
  if (fallback?.countryName || fallback?.countryCode || fallback?.state) {
    return [fallback.state, fallback.countryName || fallback.countryCode]
      .filter(Boolean)
      .join(', ');
  }
  return `Detected location (${lat.toFixed(4)}, ${lon.toFixed(4)})`;
};

const findComponent = (components: any[] = [], type: string) =>
  components.find((c) => c?.types?.includes(type));

const parseGooglePlaceLocation = (place: any): LocationState | null => {
  const components = Array.isArray(place?.address_components)
    ? place.address_components
    : [];
  if (!components.length) return null;

  const country = findComponent(components, 'country');
  const state = findComponent(components, 'administrative_area_level_1');
  const city =
    findComponent(components, 'locality') ||
    findComponent(components, 'postal_town') ||
    findComponent(components, 'administrative_area_level_2') ||
    findComponent(components, 'sublocality') ||
    findComponent(components, 'sublocality_level_1');
  const postalCode = findComponent(components, 'postal_code');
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
  onReset,
  apiRecentLocations = [],
}: LocationSelectModalProps) => {
  const [history, setHistory] = useState<LocationState[]>([]);
  const [selectedLocation, setSelectedLocation] =
    useState<LocationState | null>(currentLocation);
  const [placeQuery, setPlaceQuery] = useState('');
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState('');
  const [isMapsReady, setIsMapsReady] = useState(false);

  useEffect(() => {
    if (!open) return;
    const localHistory = readLocationHistory();
    const localLabels = new Set(localHistory.map((l) => l.label));
    const merged = [
      ...apiRecentLocations.filter((l) => !localLabels.has(l.label)),
      ...localHistory,
    ].slice(0, MAX_RECENT_LOCATIONS);
    setHistory(merged);
    setSelectedLocation(currentLocation);
    setPlaceQuery('');
    setError('');
  }, [currentLocation, open, apiRecentLocations]);

  // Poll for the already-loaded Google Maps instead of using LoadScript
  // (LoadScript conflicts when Maps is already on the page via <Script> in layout)
  useEffect(() => {
    if (!open) return;
    if ((window as any).google?.maps?.places) {
      setIsMapsReady(true);
      return;
    }
    const interval = window.setInterval(() => {
      if ((window as any).google?.maps?.places) {
        setIsMapsReady(true);
        window.clearInterval(interval);
      }
    }, 100);
    return () => window.clearInterval(interval);
  }, [open]);

  const matchingHistory = useMemo(() => {
    const query = placeQuery.trim().toLowerCase();
    if (!query) return history;
    return history.filter(
      (item) =>
        (item.label || '').toLowerCase().includes(query) ||
        (item.countryName || '').toLowerCase().includes(query) ||
        (item.state || '').toLowerCase().includes(query) ||
        (item.city || '').toLowerCase().includes(query)
    );
  }, [history, placeQuery]);

  if (!open) return null;

  const applyLocation = (location: LocationState) => {
    const nextHistory = writeLocationHistory(location);
    setHistory(nextHistory);
    onApply(location);
  };

  const handlePlaceSelect = async (address: string, placeId: string) => {
    try {
      const results = await geocodeByPlaceId(placeId);
      if (!results.length) return;
      const parsedLocation = parseGooglePlaceLocation(results[0]);
      if (!parsedLocation) return;
      setError('');
      setSelectedLocation(parsedLocation);
      setPlaceQuery(parsedLocation.label);
    } catch {
      setError('Could not get location details. Please try again.');
    }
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
        setError(
          'Unable to detect your location. Please select a recent location or country filter.'
        );
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const handleReset = () => {
    setSelectedLocation(null);
    setPlaceQuery('');
    setError('');
    onReset?.();
  };

  const handleApply = () => {
    if (!selectedLocation) {
      const manualSearch = placeQuery.trim();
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
          style={{
            borderRadius: '18px',
            boxShadow: '0 24px 60px rgba(15, 23, 42, 0.22)',
          }}
        >
          <div className="modal-body p-4">
            <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
              <div>
                <h5
                  id="locationSelectTitle"
                  className="mb-1 fw-bold"
                  style={{ color: '#183B59' }}
                >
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

            {isMapsReady ? (
              <PlacesAutocomplete
                value={placeQuery}
                onChange={(val) => {
                  setPlaceQuery(val);
                  setSelectedLocation(null);
                }}
                onSelect={handlePlaceSelect}
              >
                {({
                  getInputProps,
                  suggestions,
                  getSuggestionItemProps,
                  loading,
                }) => (
                  <div style={{ position: 'relative' }}>
                    <div className="input-group mb-2">
                      <span className="input-group-text bg-white border-end-0">
                        <i
                          className={`fa ${
                            loading ? 'fa-spinner fa-spin' : 'fa-search'
                          } text-muted`}
                        />
                      </span>
                      <input
                        {...getInputProps({
                          className: 'form-control border-start-0',
                          placeholder: 'Enter city or pincode',
                        })}
                      />
                    </div>

                    {suggestions.length > 0 && (
                      <div
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          zIndex: 10,
                          background: '#fff',
                          border: '1px solid #e2e8f0',
                          borderRadius: '10px',
                          boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                          maxHeight: '220px',
                          overflowY: 'auto',
                        }}
                      >
                        {suggestions.map((suggestion, index) => {
                          const { key, ...suggestionProps } =
                            getSuggestionItemProps(suggestion);
                          return (
                            <div
                              key={key ?? index}
                              {...suggestionProps}
                              style={{
                                padding: '10px 14px',
                                cursor: 'pointer',
                                borderBottom: '1px solid #f1f5f9',
                                background: suggestion.active
                                  ? '#f0fdf4'
                                  : '#ffffff',
                              }}
                            >
                              <i
                                className="fa fa-map-marker"
                                style={{
                                  color: '#1fc16b',
                                  marginRight: '8px',
                                  fontSize: '12px',
                                }}
                              />
                              <span
                                style={{
                                  color: '#101828',
                                  fontSize: '13px',
                                  fontWeight: 600,
                                }}
                              >
                                {suggestion.formattedSuggestion?.mainText}
                              </span>
                              {suggestion.formattedSuggestion
                                ?.secondaryText && (
                                <span
                                  style={{
                                    color: '#667085',
                                    fontSize: '12px',
                                    marginLeft: '4px',
                                  }}
                                >
                                  {suggestion.formattedSuggestion.secondaryText}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </PlacesAutocomplete>
            ) : (
              <div className="input-group mb-2">
                <span className="input-group-text bg-white border-end-0">
                  <i className="fa fa-spinner fa-spin text-muted" />
                </span>
                <input
                  className="form-control border-start-0"
                  placeholder="Loading..."
                  disabled
                />
              </div>
            )}

            {placeQuery &&
              !selectedLocation &&
              matchingHistory.length === 0 && (
                <p className="small text-muted mb-3">
                  Press Apply Location to filter RFQs by this city, state,
                  country, address, or pincode.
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
                          border: isActive
                            ? '1px solid #20A464'
                            : '1px solid #e2e8f0',
                          borderRadius: '12px',
                          background: isActive ? '#f0fdf4' : '#ffffff',
                        }}
                        onClick={() => setSelectedLocation(location)}
                      >
                        <span>
                          <span
                            className="d-block fw-semibold"
                            style={{ color: '#183B59' }}
                          >
                            {location.label}
                          </span>
                          <span className="small text-muted">
                            {[
                              location.state,
                              location.countryName || location.countryCode,
                            ]
                              .filter(Boolean)
                              .join(', ')}
                          </span>
                        </span>
                        {isActive && (
                          <span
                            style={{
                              width: '10px',
                              height: '10px',
                              borderRadius: '999px',
                              background: '#20A464',
                            }}
                            aria-label="Selected location"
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

            {error && (
              <div className="alert alert-warning small mt-3 mb-0">{error}</div>
            )}
          </div>

          <div className="modal-footer border-0 px-4 pb-4 pt-0">
            {onReset && (
              <button
                type="button"
                className="btn btn-link text-danger fw-semibold text-decoration-none px-2 me-auto"
                onClick={handleReset}
              >
                Reset
              </button>
            )}
            <button
              type="button"
              className="btn btn-light px-4"
              onClick={onClose}
            >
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
