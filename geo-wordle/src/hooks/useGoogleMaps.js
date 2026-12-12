import { useEffect, useState } from 'react';
import { API_KEY, loadGoogleMaps, onAuthFailure } from '../lib/googleMaps';

/** 'loading' | 'ready' | 'missing-key' | 'auth-error' | 'network-error' */
export function useGoogleMaps() {
    const [state, setState] = useState(() =>
        API_KEY || window.google?.maps?.Map ? 'loading' : 'missing-key'
    );

    const missing = state === 'missing-key';
    useEffect(() => {
        if (missing) return;
        let active = true;
        const unsubscribe = onAuthFailure(() => active && setState('auth-error'));
        loadGoogleMaps().then(
            () => active && setState((s) => (s === 'loading' ? 'ready' : s)),
            () => active && setState('network-error')
        );
        return () => {
            active = false;
            unsubscribe();
        };
    }, [missing]);

    return state;
}
