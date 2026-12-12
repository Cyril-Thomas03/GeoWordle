import { useEffect, useRef } from 'react';
import { Minus, Plus } from 'lucide-react';
import { mapDistance, wedgePolygon } from '../lib/geo';
import { DARK_MAP_STYLE, TIER_COLORS, tierColor } from '../lib/theme';

const PIN_PATH =
    'M12 0C5.37 0 0 5.37 0 12c0 8.4 10.2 18.9 11.03 19.74a1.36 1.36 0 0 0 1.94 0C13.8 30.9 24 20.4 24 12 24 5.37 18.63 0 12 0Z';

function pinIcon(maps, color) {
    return {
        path: PIN_PATH,
        fillColor: color,
        fillOpacity: 1,
        strokeColor: '#0b1220',
        strokeWeight: 2,
        scale: 1.25,
        anchor: new maps.Point(12, 32),
        labelOrigin: new maps.Point(12, 12),
    };
}

const ll = (p) => ({ lat: p.lat, lng: p.lng });

function dotIcon(maps, color) {
    return {
        path: maps.SymbolPath.CIRCLE,
        fillColor: color,
        fillOpacity: 1,
        strokeColor: '#0b1220',
        strokeWeight: 2.5,
        scale: 11,
    };
}

/**
 * The world map players click to guess. Draws every guess as a numbered dot,
 * a direction wedge from each miss towards the answer, and, once the round
 * is over, the answer and lines from each guess to it.
 */
export default function GuessMap({ guesses, pending, answer, finished, hardMode, onPick }) {
    const el = useRef(null);
    const map = useRef(null);
    const overlays = useRef([]);
    const onPickRef = useRef(onPick);
    const fittedFor = useRef(null);
    onPickRef.current = onPick;

    useEffect(() => {
        const maps = window.google.maps;
        map.current ??= new maps.Map(el.current, {
            center: { lat: 25, lng: 10 },
            zoom: 1,
            minZoom: 1,
            disableDefaultUI: true,
            clickableIcons: false,
            gestureHandling: 'greedy',
            draggableCursor: 'crosshair',
            backgroundColor: '#070b14',
            styles: DARK_MAP_STYLE,
        });
        const listener = map.current.addListener('click', (e) =>
            onPickRef.current?.({ lat: e.latLng.lat(), lng: e.latLng.lng() })
        );
        return () => listener.remove();
    }, []);

    // Sync overlays with the game state.
    useEffect(() => {
        const maps = window.google.maps;
        const m = map.current;
        overlays.current.forEach((o) => o.setMap(null));
        const add = (o) => overlays.current.push(o) && o;
        overlays.current = [];

        const misses = guesses.filter((g) => g.tier.id !== 'found');
        if (!finished) {
            misses.forEach((g, i) => {
                const latest = i === misses.length - 1;
                const color = tierColor(g, hardMode);
                const length = hardMode ? 0.7 : Math.min(2.4, Math.max(0.06, mapDistance(g, answer) * 1.3));
                add(
                    new maps.Polygon({
                        map: m,
                        paths: wedgePolygon(g, g.direction * 45, 22.5, length),
                        clickable: false,
                        strokeColor: color,
                        strokeOpacity: latest ? 0.7 : 0.25,
                        strokeWeight: 1,
                        fillColor: color,
                        fillOpacity: latest ? 0.16 : 0.06,
                        zIndex: 1,
                    })
                );
            });
        }

        if (finished && answer) {
            guesses.forEach((g) => {
                if (g.tier.id === 'found') return;
                add(
                    new maps.Polyline({
                        map: m,
                        path: [ll(g), ll(answer)],
                        geodesic: true,
                        clickable: false,
                        strokeOpacity: 0,
                        icons: [
                            {
                                icon: { path: 'M 0,-1 0,1', strokeOpacity: 0.8, strokeColor: '#e2e8f0', scale: 2 },
                                offset: '0',
                                repeat: '10px',
                            },
                        ],
                        zIndex: 2,
                    })
                );
            });
            add(
                new maps.Marker({
                    map: m,
                    position: ll(answer),
                    icon: pinIcon(maps, TIER_COLORS.found),
                    label: { text: '★', color: '#0b1220', fontSize: '13px', fontWeight: '700' },
                    zIndex: 1000,
                    title: 'The answer',
                })
            );
        }

        guesses.forEach((g, i) =>
            add(
                new maps.Marker({
                    map: m,
                    position: ll(g),
                    clickable: false,
                    icon: dotIcon(maps, tierColor(g, hardMode)),
                    label: { text: String(i + 1), color: '#0b1220', fontSize: '11px', fontWeight: '700' },
                    zIndex: 10 + i,
                })
            )
        );

        if (pending && !finished) {
            add(
                new maps.Marker({
                    map: m,
                    position: ll(pending),
                    clickable: false,
                    icon: pinIcon(maps, '#f8fafc'),
                    zIndex: 999,
                    animation: maps.Animation.DROP,
                })
            );
        }
    }, [guesses, pending, answer, finished, hardMode]);

    // Zoom out to show everything once a round finishes.
    useEffect(() => {
        if (!finished || !answer || fittedFor.current === answer.pano) return;
        fittedFor.current = answer.pano;
        const bounds = new window.google.maps.LatLngBounds();
        bounds.extend(ll(answer));
        guesses.forEach((g) => bounds.extend(ll(g)));
        map.current.fitBounds(bounds, 48);
        if (guesses.length <= 1 || guesses.every((g) => g.distance < 50)) {
            map.current.setZoom(Math.min(map.current.getZoom() ?? 8, 8));
        }
    }, [finished, answer, guesses]);

    const zoom = (delta) => map.current?.setZoom((map.current.getZoom() ?? 1) + delta);

    return (
        <div className='relative h-full w-full'>
            <div ref={el} className='absolute inset-0' />
            <div className='absolute top-3 right-3 z-10 flex flex-col overflow-hidden rounded-xl glass shadow-lg'>
                <button
                    type='button'
                    onClick={() => zoom(1)}
                    className='grid size-9 place-items-center text-slate-300 transition hover:bg-white/10 hover:text-white'
                    aria-label='Zoom in'
                >
                    <Plus className='size-4' />
                </button>
                <div className='h-px bg-white/10' />
                <button
                    type='button'
                    onClick={() => zoom(-1)}
                    className='grid size-9 place-items-center text-slate-300 transition hover:bg-white/10 hover:text-white'
                    aria-label='Zoom out'
                >
                    <Minus className='size-4' />
                </button>
            </div>
        </div>
    );
}
