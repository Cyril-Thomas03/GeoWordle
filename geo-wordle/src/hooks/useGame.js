import { useCallback, useEffect, useMemo, useState } from 'react';
import { createRng, dateKey, dayNumber } from '../lib/daily';
import { findLocation, reverseGeocode } from '../lib/googleMaps';
import { gameStatus, MAX_GUESSES, scoreGuess } from '../lib/game';
import { load, save } from '../lib/storage';

const randomId = () => `practice-${Math.floor(Math.random() * 2 ** 32).toString(36)}`;

function freshGame(mode) {
    return {
        id: mode === 'daily' ? dateKey() : randomId(),
        location: null,
        points: [],
        hardMode: null, // locked in at the first guess
    };
}

function restore(mode) {
    const saved = load(mode, null);
    if (!saved) return freshGame(mode);
    if (mode === 'daily' && saved.id !== dateKey()) return freshGame(mode);
    return { ...freshGame(mode), ...saved };
}

/**
 * State for one round: the hidden location, the guesses made so far and the
 * derived status. Daily rounds are seeded by date; both modes persist to
 * localStorage so a refresh never loses progress.
 */
export function useGame(mode, { mapsReady, hardMode }) {
    const [game, setGame] = useState(() => restore(mode));
    const [error, setError] = useState(null);

    // `mode` is fixed for the lifetime of the hook: the caller remounts
    // (key={mode}) when switching between daily and practice.
    useEffect(() => save(mode, game), [mode, game]);

    // Find a location for rounds that don't have one yet.
    const needsLocation = mapsReady && !game.location && !error;
    useEffect(() => {
        if (!needsLocation) return;
        let cancelled = false;
        const id = game.id;
        const seed = mode === 'daily' ? `geowordle:${id}` : id;

        (async () => {
            try {
                const location = await findLocation(createRng(seed));
                if (cancelled) return;
                setGame((g) => (g.id === id ? { ...g, location } : g));
                const place = await reverseGeocode(location);
                if (cancelled || !place) return;
                setGame((g) =>
                    g.id === id ? { ...g, location: { ...g.location, ...place } } : g
                );
            } catch (err) {
                if (!cancelled) setError(err);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [needsLocation, game.id, mode]);

    const guesses = useMemo(
        () => (game.location ? game.points.map((p) => scoreGuess(p, game.location)) : []),
        [game.points, game.location]
    );
    const status = gameStatus(guesses, MAX_GUESSES);

    const submitGuess = useCallback(
        (point) => {
            setGame((g) => {
                if (!g.location) return g;
                const scored = g.points.map((p) => scoreGuess(p, g.location));
                if (gameStatus(scored, MAX_GUESSES) !== 'playing') return g;
                return {
                    ...g,
                    points: [...g.points, { lat: point.lat, lng: point.lng }],
                    hardMode: g.hardMode ?? hardMode,
                };
            });
        },
        [hardMode]
    );

    const newRound = useCallback(() => {
        setError(null);
        setGame(freshGame(mode));
    }, [mode]);

    const retry = useCallback(() => setError(null), []);

    return {
        id: game.id,
        day: mode === 'daily' ? dayNumber(game.id) : null,
        location: game.location,
        guesses,
        status,
        hardMode: game.hardMode ?? hardMode,
        loading: !game.location && !error,
        error,
        submitGuess,
        newRound,
        retry,
    };
}
