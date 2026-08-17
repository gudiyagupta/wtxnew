export type Coordinates = { latitude: number; longitude: number };

export type GeocodableAddress = {
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  zipCode?: string | null;
};

const SDK_POLL_MS = 100;
const SDK_TIMEOUT_MS = 8000;

export const buildGeocodeQuery = (address?: GeocodableAddress | null) =>
  [
    address?.addressLine1,
    address?.addressLine2,
    address?.city,
    address?.state,
    address?.zipCode,
    address?.country,
  ]
    .map((part) => (typeof part === 'string' ? part.trim() : ''))
    .filter(Boolean)
    .join(', ');

const waitForGeocoder = (): Promise<any | null> =>
  new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(null);
      return;
    }

    const existing = (window as any).google?.maps?.Geocoder;
    if (existing) {
      resolve(new existing());
      return;
    }

    const startedAt = Date.now();
    const timer = setInterval(() => {
      const Geocoder = (window as any).google?.maps?.Geocoder;
      if (Geocoder) {
        clearInterval(timer);
        resolve(new Geocoder());
        return;
      }
      if (Date.now() - startedAt >= SDK_TIMEOUT_MS) {
        clearInterval(timer);
        resolve(null);
      }
    }, SDK_POLL_MS);
  });

export const geocodeAddress = async (
  address?: GeocodableAddress | null
): Promise<Coordinates | null> => {
  const query = buildGeocodeQuery(address);
  if (!query) return null;

  const geocoder = await waitForGeocoder();
  if (!geocoder) {
    console.warn('[geocode] Google Maps SDK unavailable — cannot resolve', query);
    return null;
  }

  return new Promise<Coordinates | null>((resolve) => {
    try {
      geocoder.geocode({ address: query }, (results: any[], status: string) => {
        if (status !== 'OK' || !results?.length) {
          console.warn('[geocode] no match', { query, status });
          resolve(null);
          return;
        }

        const location = results[0]?.geometry?.location;
        const latitude =
          typeof location?.lat === 'function' ? location.lat() : null;
        const longitude =
          typeof location?.lng === 'function' ? location.lng() : null;

        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
          resolve(null);
          return;
        }

        resolve({ latitude, longitude });
      });
    } catch (err) {
      console.error('[geocode] lookup failed', err);
      resolve(null);
    }
  });
};
