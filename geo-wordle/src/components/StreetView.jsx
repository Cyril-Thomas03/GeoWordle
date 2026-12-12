import { useCallback, useEffect, useRef } from 'react';
import { RotateCcw } from 'lucide-react';

const PANO_OPTIONS = {
    disableDefaultUI: true,
    addressControl: false, // would give away the street / town
    showRoadLabels: false,
    linksControl: true, // movement arrows
    clickToGo: true,
    scrollwheel: true,
    panControl: false,
    zoomControl: false,
    fullscreenControl: false,
    motionTracking: false,
    motionTrackingControl: false,
    enableCloseButton: false,
    visible: false,
};

/** Full-bleed Street View panorama with a "back to start" button. */
export default function StreetView({ location, children }) {
    const el = useRef(null);
    const pano = useRef(null);

    const goToStart = useCallback(() => {
        if (!pano.current || !location) return;
        pano.current.setOptions({
            pano: location.pano,
            pov: { heading: location.heading, pitch: 0 },
            zoom: 0,
            visible: true,
        });
    }, [location]);

    useEffect(() => {
        pano.current ??= new window.google.maps.StreetViewPanorama(el.current, PANO_OPTIONS);
        goToStart();
    }, [goToStart]);

    return (
        <div className='relative h-full w-full'>
            <div ref={el} className='absolute inset-0' />
            {location && (
                <button
                    type='button'
                    onClick={goToStart}
                    className='glass absolute bottom-9 left-3 z-10 flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium text-slate-200 shadow-lg transition hover:bg-ink-800 hover:text-white'
                    title='Return to where you started'
                >
                    <RotateCcw className='size-4' />
                    <span className='hidden sm:inline'>Back to start</span>
                </button>
            )}
            {children}
        </div>
    );
}
