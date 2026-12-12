import { bearingDeg, compassIndex, distanceKm, proximity, tierFor } from './geo';

export { MAX_GUESSES } from './storage';

/** A guess this close (km) or closer wins. */
export const WIN_RADIUS_KM = 200;

/** Extra clues that unlock after a number of missed guesses. */
export const CLUES = [
    { id: 'continent', label: 'Continent', after: 3 },
    { id: 'country', label: 'Country', after: 5 },
];

/** Everything the UI needs to know about one guess. */
export function scoreGuess(point, answer) {
    const distance = distanceKm(point, answer);
    const bearing = bearingDeg(point, answer);
    return {
        ...point,
        distance,
        bearing,
        direction: compassIndex(bearing),
        proximity: proximity(distance),
        tier: tierFor(distance, WIN_RADIUS_KM),
    };
}

export function gameStatus(guesses, maxGuesses) {
    if (guesses.some((g) => g.tier.id === 'found')) return 'won';
    if (guesses.length >= maxGuesses) return 'lost';
    return 'playing';
}
