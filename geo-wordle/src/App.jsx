import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header';
import Game from './components/Game';
import HelpModal from './components/HelpModal';
import StatsModal from './components/Stats';
import SettingsModal from './components/SettingsModal';
import SetupScreen from './components/SetupScreen';
import { useGoogleMaps } from './hooks/useGoogleMaps';
import { dateKey, dayNumber } from './lib/daily';
import { EMPTY_STATS, liveStats, load, save } from './lib/storage';

const DEFAULT_SETTINGS = { units: 'km', hardMode: false };

function usePersistentState(key, fallback) {
    const [value, setValue] = useState(() => load(key, fallback));
    useEffect(() => save(key, value), [key, value]);
    return [value, setValue];
}

export default function App() {
    const maps = useGoogleMaps();
    const [mode, setMode] = useState('daily');
    const [modal, setModal] = useState(null); // 'help' | 'stats' | 'settings'
    const [settings, setSettings] = usePersistentState('settings', DEFAULT_SETTINGS);
    const [stats, setStats] = usePersistentState('stats', EMPTY_STATS);
    const [toastMsg, setToastMsg] = useState(null);
    const toastTimer = useRef(null);
    const close = useCallback(() => setModal(null), []);

    // First visit: explain the rules.
    useEffect(() => {
        if (!load('seen-help', { seen: false }).seen) {
            setModal('help');
            save('seen-help', { seen: true });
        }
    }, []);

    const toast = useCallback((msg) => {
        setToastMsg(msg);
        clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToastMsg(null), 2200);
    }, []);

    // Hard mode can't be toggled mid-way through today's puzzle.
    const daily = load('daily', null);
    const hardModeLocked =
        mode === 'daily' && daily?.id === dateKey() && daily.points?.length > 0;

    if (maps !== 'ready' && maps !== 'loading') return <SetupScreen reason={maps} />;

    return (
        <div className='flex h-dvh flex-col'>
            <Header
                mode={mode}
                onModeChange={setMode}
                day={dayNumber()}
                onHelp={() => setModal('help')}
                onStats={() => setModal('stats')}
                onSettings={() => setModal('settings')}
            />

            {maps === 'ready' ? (
                <Game
                    key={mode}
                    mode={mode}
                    settings={settings}
                    stats={liveStats(stats)}
                    setStats={setStats}
                    onPractice={() => setMode('practice')}
                    toast={toast}
                />
            ) : (
                <div className='grid flex-1 place-items-center text-sm text-slate-500'>Loading Google Maps…</div>
            )}

            <HelpModal open={modal === 'help'} onClose={close} units={settings.units} />
            <StatsModal open={modal === 'stats'} onClose={close} stats={liveStats(stats)} />
            <SettingsModal
                open={modal === 'settings'}
                onClose={close}
                settings={settings}
                onChange={setSettings}
                hardModeLocked={hardModeLocked}
            />

            {toastMsg && (
                <div
                    key={toastMsg}
                    className='pointer-events-none fixed top-32 left-1/2 z-[60] -translate-x-1/2 animate-rise rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink-950 shadow-2xl'
                    role='status'
                >
                    {toastMsg}
                </div>
            )}
        </div>
    );
}
