import { REGIONS } from './regions';

export const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

let loadPromise = null;
let authFailed = false;
const authListeners = new Set();

/** Subscribe to Google's "this API key is not valid" callback. */
export function onAuthFailure(listener) {
    if (authFailed) listener();
    authListeners.add(listener);
    return () => authListeners.delete(listener);
}

/** Load the Maps JavaScript API once. Resolves with `google.maps`. */
export function loadGoogleMaps() {
    if (window.google?.maps?.Map) return Promise.resolve(window.google.maps);
    if (loadPromise) return loadPromise;
    if (!API_KEY) return Promise.reject(new Error('missing-key'));

    window.gm_authFailure = () => {
        authFailed = true;
        authListeners.forEach((fn) => fn());
    };

    loadPromise = new Promise((resolve, reject) => {
        window.__geowordleMapsReady = () => resolve(window.google.maps);
        const script = document.createElement('script');
        script.src =
            'https://maps.googleapis.com/maps/api/js?' +
            new URLSearchParams({
                key: API_KEY,
                v: 'weekly',
                loading: 'async',
                callback: '__geowordleMapsReady',
            });
        script.async = true;
        script.onerror = () => {
            loadPromise = null;
            reject(new Error('network'));
        };
        document.head.appendChild(script);
    });
    return loadPromise;
}

/**
 * Find a random outdoor, official Google Street View panorama.
 * Deterministic for a given RNG sequence (used for the daily puzzle).
 */
export async function findLocation(rng, { maxAttempts = 40 } = {}) {
    const maps = window.google.maps;
    const service = new maps.StreetViewService();

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        // Always consume the same number of random values per attempt so the
        // sequence (and therefore the daily location) stays reproducible.
        const region = REGIONS[Math.floor(rng() * REGIONS.length)];
        const dLat = (rng() * 2 - 1) * region.spread;
        const dLng = ((rng() * 2 - 1) * region.spread) / Math.cos((region.lat * Math.PI) / 180);
        const heading = Math.round(rng() * 360);

        try {
            const { data } = await service.getPanorama({
                location: { lat: region.lat + dLat, lng: region.lng + dLng },
                radius: 50000,
                source: maps.StreetViewSource.OUTDOOR,
                preference: maps.StreetViewPreference.NEAREST,
            });
            const official = !data.copyright || /google/i.test(data.copyright);
            if (!data.location?.latLng || !official || !data.links?.length) continue;
            return {
                lat: data.location.latLng.lat(),
                lng: data.location.latLng.lng(),
                pano: data.location.pano,
                heading,
                continent: region.continent,
            };
        } catch (err) {
            // ZERO_RESULTS: no coverage near this point, try another one.
            if (err?.code && err.code !== 'ZERO_RESULTS' && err.code !== 'UNKNOWN_ERROR') throw err;
        }
    }
    throw new Error('no-panorama');
}

/**
 * Best-effort reverse geocode to a country + place name. Needs the Geocoding
 * API enabled on the key; returns null if it isn't (the game still works).
 */
export async function reverseGeocode({ lat, lng }) {
    try {
        const geocoder = new window.google.maps.Geocoder();
        const { results } = await geocoder.geocode({ location: { lat, lng } });
        const pick = (type) => {
            for (const r of results) {
                const c = r.address_components.find((ac) => ac.types.includes(type));
                if (c) return c.long_name;
            }
            return null;
        };
        const country = pick('country');
        const place =
            pick('locality') ||
            pick('postal_town') ||
            pick('administrative_area_level_2') ||
            pick('administrative_area_level_1');
        return country ? { country, place } : null;
    } catch {
        return null;
    }
}
