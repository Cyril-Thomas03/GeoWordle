import { dayNumber } from './daily';

const PREFIX = 'geowordle:v2:';

export function load(key, fallback) {
    try {
        const raw = localStorage.getItem(PREFIX + key);
        return raw == null ? fallback : { ...fallback, ...JSON.parse(raw) };
    } catch {
        return fallback;
    }
}

export function save(key, value) {
    try {
        localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
        // Private mode / storage full: the game still works, it just won't persist.
    }
}

export const MAX_GUESSES = 6;

export const EMPTY_STATS = {
    played: 0,
    wins: 0,
    currentStreak: 0,
    maxStreak: 0,
    distribution: [0, 0, 0, 0, 0, 0],
    lastDay: null, // puzzle number of the last finished daily
};

/** Pure: returns new stats after finishing the daily puzzle `day`. */
export function recordResult(stats, { day, won, guesses }) {
    if (stats.lastDay != null && stats.lastDay >= day) return stats; // already counted
    const continued = stats.lastDay === day - 1;
    const currentStreak = won ? (continued ? stats.currentStreak + 1 : 1) : 0;
    const distribution = [...stats.distribution];
    if (won) distribution[guesses - 1] += 1;
    return {
        played: stats.played + 1,
        wins: stats.wins + (won ? 1 : 0),
        currentStreak,
        maxStreak: Math.max(stats.maxStreak, currentStreak),
        distribution,
        lastDay: day,
    };
}

/** A streak only survives if yesterday's (or today's) puzzle was played. */
export function liveStats(stats, today = dayNumber()) {
    if (stats.lastDay == null || stats.lastDay >= today - 1) return stats;
    return { ...stats, currentStreak: 0 };
}
