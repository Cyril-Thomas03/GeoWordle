// Geometry helpers for distances, directions and the hint wedge.
//
// Distances are great-circle (the real distance between two points).
// Directions are *rhumb-line* bearings: the direction of the straight line
// between two points on the (Mercator) map the player is looking at. A
// great-circle bearing would say "go north" from New York to Tokyo, which is
// correct on a globe but confusing on a flat map.

export const EARTH_RADIUS_KM = 6371.0088;
export const MAX_DISTANCE_KM = Math.PI * EARTH_RADIUS_KM; // half the circumference
const MAX_MERCATOR_LAT = 85;

const toRad = (deg) => (deg * Math.PI) / 180;
const toDeg = (rad) => (rad * 180) / Math.PI;

export const normalizeLng = (lng) => ((((lng + 180) % 360) + 360) % 360) - 180;

export function distanceKm(a, b) {
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const h =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Web-Mercator y for a latitude (in radians of "x"), clamped so poles stay finite.
const mercatorY = (lat) => {
    const clamped = Math.max(-MAX_MERCATOR_LAT, Math.min(MAX_MERCATOR_LAT, lat));
    return Math.log(Math.tan(Math.PI / 4 + toRad(clamped) / 2));
};
const latFromMercatorY = (y) => toDeg(2 * Math.atan(Math.exp(y)) - Math.PI / 2);

// Shortest longitude difference (radians), so hints wrap across the date line.
const lngDelta = (from, to) => {
    let d = toRad(to.lng - from.lng);
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    return d;
};

/** Rhumb-line bearing in degrees (0 = north, 90 = east). */
export function bearingDeg(from, to) {
    const dx = lngDelta(from, to);
    const dy = mercatorY(to.lat) - mercatorY(from.lat);
    return (toDeg(Math.atan2(dx, dy)) + 360) % 360;
}

/** Distance between two points measured in Mercator map units. */
export function mapDistance(from, to) {
    const dx = lngDelta(from, to);
    const dy = mercatorY(to.lat) - mercatorY(from.lat);
    return Math.hypot(dx, dy);
}

export const DIRECTIONS = [
    { short: 'N', name: 'North', emoji: '⬆️' },
    { short: 'NE', name: 'North-East', emoji: '↗️' },
    { short: 'E', name: 'East', emoji: '➡️' },
    { short: 'SE', name: 'South-East', emoji: '↘️' },
    { short: 'S', name: 'South', emoji: '⬇️' },
    { short: 'SW', name: 'South-West', emoji: '↙️' },
    { short: 'W', name: 'West', emoji: '⬅️' },
    { short: 'NW', name: 'North-West', emoji: '↖️' },
];

/** Snap a bearing to one of the 8 compass points. */
export function compassIndex(bearing) {
    return Math.round((((bearing % 360) + 360) % 360) / 45) % 8;
}

/**
 * Polygon (lat/lng list) for a pie-slice that starts at `from`, is centred on
 * `centerBearing` and spans ±halfAngle degrees. Built in Mercator space so it
 * looks like a perfect wedge on the map, and so the answer, whose rhumb
 * bearing is within the slice, is guaranteed to be inside it.
 */
export function wedgePolygon(from, centerBearing, halfAngle, length) {
    const x0 = toRad(from.lng);
    const y0 = mercatorY(from.lat);
    const yMax = mercatorY(MAX_MERCATOR_LAT);
    const points = [{ lat: from.lat, lng: from.lng }];
    const steps = Math.max(8, Math.ceil(halfAngle / 2));
    for (let i = 0; i <= steps; i++) {
        const a = toRad(centerBearing - halfAngle + (2 * halfAngle * i) / steps);
        const x = x0 + length * Math.sin(a);
        const y = Math.max(-yMax, Math.min(yMax, y0 + length * Math.cos(a)));
        points.push({ lat: latFromMercatorY(y), lng: normalizeLng(toDeg(x)) });
    }
    return points;
}

export function proximity(km) {
    return Math.max(0, Math.round((1 - km / MAX_DISTANCE_KM) * 100));
}

// Proximity tiers ("temperature"), closest first. The winning tier is set
// by the game's win radius.
export const TIERS = [
    { id: 'found', label: 'Found it', max: null, emoji: '🟩' },
    { id: 'scorching', label: 'Scorching', max: 750, emoji: '🟥' },
    { id: 'hot', label: 'Hot', max: 2000, emoji: '🟧' },
    { id: 'warm', label: 'Warm', max: 4000, emoji: '🟨' },
    { id: 'cold', label: 'Cold', max: 8000, emoji: '🟦' },
    { id: 'freezing', label: 'Freezing', max: Infinity, emoji: '⬜' },
];

export function tierFor(km, winRadiusKm) {
    if (km <= winRadiusKm) return TIERS[0];
    return TIERS.slice(1).find((t) => km < t.max);
}

const KM_PER_MILE = 1.609344;

export function formatDistance(km, units = 'km') {
    const value = units === 'mi' ? km / KM_PER_MILE : km;
    const rounded = value < 10 ? Math.round(value * 10) / 10 : Math.round(value);
    return `${rounded.toLocaleString('en-US')} ${units}`;
}
