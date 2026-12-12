import { describe, expect, it } from 'vitest';
import {
    bearingDeg,
    compassIndex,
    distanceKm,
    DIRECTIONS,
    formatDistance,
    mapDistance,
    wedgePolygon,
} from './geo';
import { createRng, dayNumber, dateKey } from './daily';
import { EMPTY_STATS, liveStats, recordResult } from './storage';
import { gameStatus, scoreGuess, WIN_RADIUS_KM } from './game';
import { shareText } from './share';

const LONDON = { lat: 51.5074, lng: -0.1278 };
const PARIS = { lat: 48.8566, lng: 2.3522 };
const TOKYO = { lat: 35.6762, lng: 139.6503 };
const NEW_YORK = { lat: 40.7128, lng: -74.006 };
const ANCHORAGE = { lat: 61.2181, lng: -149.9003 };
const VLADIVOSTOK = { lat: 43.1155, lng: 131.8855 };

const dir = (from, to) => DIRECTIONS[compassIndex(bearingDeg(from, to))].short;

describe('geo', () => {
    it('measures great-circle distance', () => {
        expect(distanceKm(LONDON, PARIS)).toBeCloseTo(344, -1);
        expect(distanceKm(LONDON, LONDON)).toBe(0);
    });

    it('gives map-style (rhumb) directions', () => {
        expect(dir(LONDON, PARIS)).toBe('SE');
        expect(dir(PARIS, LONDON)).toBe('NW');
        // Across the Pacific is the shorter way on the map, so: west.
        expect(dir(NEW_YORK, TOKYO)).toBe('W');
        expect(dir({ lat: 0, lng: 0 }, { lat: 10, lng: 0 })).toBe('N');
        expect(dir({ lat: 0, lng: 0 }, { lat: 0, lng: -10 })).toBe('W');
    });

    it('wraps across the date line', () => {
        // Anchorage -> Vladivostok: the short way is west across the date line,
        // not ~280 degrees east across the whole map.
        expect(dir(ANCHORAGE, VLADIVOSTOK)).toBe('W');
        expect(dir(VLADIVOSTOK, ANCHORAGE)).toBe('E');
    });

    it('snaps bearings to 8 compass points', () => {
        expect(compassIndex(0)).toBe(0);
        expect(compassIndex(22)).toBe(0);
        expect(compassIndex(23)).toBe(1);
        expect(compassIndex(359)).toBe(0);
        expect(compassIndex(180)).toBe(4);
    });

    it('builds a wedge that contains the answer', () => {
        // Point-in-polygon test in Mercator-ish space (fine for these sizes).
        const contains = (poly, p) => {
            let inside = false;
            for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
                const a = poly[i];
                const b = poly[j];
                if (a.lat > p.lat !== b.lat > p.lat &&
                    p.lng < ((b.lng - a.lng) * (p.lat - a.lat)) / (b.lat - a.lat) + a.lng) {
                    inside = !inside;
                }
            }
            return inside;
        };
        for (const [from, to] of [[LONDON, PARIS], [PARIS, LONDON], [NEW_YORK, LONDON]]) {
            const b = bearingDeg(from, to);
            const poly = wedgePolygon(from, compassIndex(b) * 45, 22.5, mapDistance(from, to) * 1.3);
            expect(contains(poly, to)).toBe(true);
        }
    });

    it('formats distances', () => {
        expect(formatDistance(1234.4)).toBe('1,234 km');
        expect(formatDistance(1.609344, 'mi')).toBe('1 mi');
        expect(formatDistance(5.55)).toBe('5.6 km');
    });
});

describe('daily', () => {
    it('numbers puzzles from 2024-01-01', () => {
        expect(dayNumber('2024-01-01')).toBe(1);
        expect(dayNumber('2025-01-01')).toBe(367);
        expect(dateKey(new Date(2026, 11, 12))).toBe('2026-12-12');
    });

    it('is deterministic per seed', () => {
        const a = createRng('geowordle:2026-12-12');
        const b = createRng('geowordle:2026-12-12');
        const c = createRng('geowordle:2026-12-13');
        const seqA = [a(), a(), a()];
        expect([b(), b(), b()]).toEqual(seqA);
        expect(c()).not.toBe(seqA[0]);
        seqA.forEach((v) => expect(v >= 0 && v < 1).toBe(true));
    });
});

describe('game', () => {
    it('wins within the radius and loses after six misses', () => {
        const near = scoreGuess({ lat: PARIS.lat + 0.5, lng: PARIS.lng }, PARIS);
        expect(near.distance).toBeLessThan(WIN_RADIUS_KM);
        expect(near.tier.id).toBe('found');
        expect(gameStatus([near], 6)).toBe('won');

        const far = scoreGuess(TOKYO, PARIS);
        expect(far.tier.id).toBe('freezing');
        expect(gameStatus(Array(5).fill(far), 6)).toBe('playing');
        expect(gameStatus(Array(6).fill(far), 6)).toBe('lost');
    });
});

describe('stats', () => {
    it('tracks streaks and distribution', () => {
        let s = recordResult(EMPTY_STATS, { day: 10, won: true, guesses: 3 });
        s = recordResult(s, { day: 11, won: true, guesses: 2 });
        expect(s.currentStreak).toBe(2);
        expect(s.distribution).toEqual([0, 1, 1, 0, 0, 0]);
        // Same day again is ignored.
        expect(recordResult(s, { day: 11, won: true, guesses: 1 })).toBe(s);
        // A skipped day resets the streak.
        const gap = recordResult(s, { day: 13, won: true, guesses: 4 });
        expect(gap.currentStreak).toBe(1);
        expect(gap.maxStreak).toBe(2);
        const loss = recordResult(gap, { day: 14, won: false, guesses: 6 });
        expect(loss.currentStreak).toBe(0);
        expect(loss.played).toBe(4);
        expect(loss.wins).toBe(3);
        expect(liveStats(gap, 15).currentStreak).toBe(0);
        expect(liveStats(gap, 14).currentStreak).toBe(1);
    });
});

describe('share', () => {
    it('produces a spoiler-free summary', () => {
        const guesses = [scoreGuess(TOKYO, PARIS), scoreGuess(LONDON, PARIS), scoreGuess(PARIS, PARIS)];
        const text = shareText({ mode: 'daily', day: 1077, guesses, won: true, hardMode: false, units: 'km', url: 'https://x.test' });
        expect(text.split('\n')).toEqual([
            'GeoWordle #1,077 3/6 🌍',
            '',
            '⬜ ⬅️ 9,712 km',
            '🟥 ↘️ 344 km',
            '🟩 🎯',
            '',
            'https://x.test',
        ]);
    });
});
