import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, MapPin, RefreshCw, Shuffle, Trophy } from 'lucide-react';
import { useGame } from '../hooks/useGame';
import { MAX_GUESSES } from '../lib/game';
import { recordResult } from '../lib/storage';
import { shareText } from '../lib/share';
import { tierColor } from '../lib/theme';
import StreetView from './StreetView';
import GuessMap from './GuessMap';
import GuessGrid from './GuessGrid';
import HintCard from './HintCard';
import ResultModal from './ResultModal';
import { Logo } from './Header';

function GuessPips({ guesses, hardMode }) {
    return (
        <div className='glass flex items-center gap-2 rounded-full px-3 py-2 shadow-lg'>
            <span className='text-xs font-semibold text-slate-300 tabular-nums'>
                {guesses.length}/{MAX_GUESSES}
            </span>
            <div className='flex gap-1'>
                {Array.from({ length: MAX_GUESSES }, (_, i) => {
                    const g = guesses[i];
                    return (
                        <span
                            key={i}
                            className={`size-2.5 rounded-full ${g ? 'animate-pop' : 'bg-white/15'}`}
                            style={g ? { background: tierColor(g, hardMode) } : undefined}
                        />
                    );
                })}
            </div>
        </div>
    );
}

function LoadingOverlay({ error, onRetry }) {
    return (
        <div className='absolute inset-0 z-20 grid place-items-center bg-ink-900'>
            <div className='flex flex-col items-center text-center'>
                {error ? (
                    <>
                        <p className='font-display text-lg font-semibold'>Couldn't find a Street View spot</p>
                        <p className='mt-1 max-w-xs text-sm text-slate-400'>
                            {error.code === 'OVER_QUERY_LIMIT'
                                ? 'The Maps API quota was hit. Try again in a bit.'
                                : 'Something went wrong talking to Google Street View.'}
                        </p>
                        <button
                            type='button'
                            onClick={onRetry}
                            className='mt-5 flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-ink-950 hover:bg-slate-200'
                        >
                            <RefreshCw className='size-4' /> Try again
                        </button>
                    </>
                ) : (
                    <>
                        <Logo className='size-14 animate-float' />
                        <p className='mt-4 font-display text-lg font-semibold'>Finding a location…</p>
                        <p className='mt-1 text-sm text-slate-400'>Spinning the globe</p>
                    </>
                )}
            </div>
        </div>
    );
}

export default function Game({ mode, settings, setStats, stats, onPractice, toast }) {
    const game = useGame(mode, { mapsReady: true, hardMode: settings.hardMode });
    const { status, guesses, location, hardMode } = game;
    const [pending, setPendingState] = useState(null);
    // Mirror in a ref so a fast click-then-Enter never sees a stale pin.
    const pendingRef = useRef(null);
    const setPending = useCallback((p) => {
        pendingRef.current = p;
        setPendingState(p);
    }, []);
    const [resultOpen, setResultOpen] = useState(false);
    const [copied, setCopied] = useState(false);
    const [shake, setShake] = useState(false);
    const finished = status !== 'playing';
    const wasPlaying = useRef(status === 'playing');

    // Record daily stats and pop the result dialog when a round ends.
    useEffect(() => {
        if (!finished) {
            wasPlaying.current = true;
            return;
        }
        if (mode === 'daily') {
            setStats((s) =>
                recordResult(s, { day: game.day, won: status === 'won', guesses: guesses.length })
            );
        }
        if (wasPlaying.current) {
            wasPlaying.current = false;
            const t = setTimeout(() => setResultOpen(true), 1400);
            return () => clearTimeout(t);
        }
    }, [finished, mode, status, game.day, guesses.length, setStats]);

    const submit = useCallback(() => {
        if (finished || !location) return;
        const pin = pendingRef.current;
        if (!pin) {
            setShake(true);
            setTimeout(() => setShake(false), 400);
            toast('Drop a pin on the map first');
            return;
        }
        game.submitGuess(pin);
        setPending(null);
    }, [finished, location, game, toast, setPending]);

    // Enter / Space locks in the guess.
    useEffect(() => {
        const onKey = (e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            if (document.querySelector('[role="dialog"]')) return;
            if (e.target.closest?.('button, a, input')) return;
            e.preventDefault();
            submit();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [submit]);

    const share = async () => {
        const text = shareText({
            mode,
            day: game.day,
            guesses,
            won: status === 'won',
            hardMode,
            units: settings.units,
            url: window.location.origin,
        });
        try {
            if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) {
                await navigator.share({ text });
                return;
            }
            await navigator.clipboard.writeText(text);
            setCopied(true);
            toast('Results copied to clipboard');
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // User cancelled the share sheet or clipboard was blocked.
        }
    };

    const dateLabel = new Date().toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    });

    return (
        <main className='flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 pb-3 lg:flex-row lg:overflow-hidden sm:px-5 sm:pb-5'>
            {/* Street View */}
            <section className='relative h-[52dvh] shrink-0 overflow-hidden rounded-3xl border border-white/[0.07] bg-ink-900 shadow-2xl shadow-black/40 lg:h-auto lg:flex-1'>
                <StreetView location={location}>
                    <div className='pointer-events-none absolute inset-x-3 top-3 z-10 flex items-start justify-between gap-2'>
                        <div className='glass rounded-full px-3.5 py-2 text-xs font-semibold text-slate-200 shadow-lg'>
                            {mode === 'daily' ? (
                                <>
                                    Daily #{game.day} <span className='text-slate-500'>·</span> {dateLabel}
                                </>
                            ) : (
                                'Practice round'
                            )}
                        </div>
                        <GuessPips guesses={guesses} hardMode={hardMode} />
                    </div>
                </StreetView>
                {(game.loading || game.error) && <LoadingOverlay error={game.error} onRetry={game.retry} />}
            </section>

            {/* Side panel */}
            <aside className='flex shrink-0 flex-col gap-3 lg:w-[400px] xl:w-[420px]'>
                <HintCard
                    status={status}
                    guesses={guesses}
                    location={location}
                    hardMode={hardMode}
                    units={settings.units}
                    loading={game.loading}
                />

                <section className='relative h-[46dvh] shrink-0 overflow-hidden rounded-3xl border border-white/[0.07] bg-ink-900 shadow-xl shadow-black/30 lg:h-auto lg:min-h-56 lg:flex-1'>
                    <GuessMap
                        guesses={guesses}
                        pending={pending}
                        answer={location}
                        finished={finished}
                        hardMode={hardMode}
                        onPick={finished || !location ? null : setPending}
                    />
                    <div className='absolute inset-x-3 bottom-3 z-10'>
                        {finished ? (
                            <div className='flex gap-2'>
                                <button
                                    type='button'
                                    onClick={() => setResultOpen(true)}
                                    className='flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 font-semibold text-ink-950 shadow-xl transition hover:bg-slate-200 active:scale-[0.98]'
                                >
                                    <Trophy className='size-4' /> Results
                                </button>
                                {mode === 'practice' && (
                                    <button
                                        type='button'
                                        onClick={() => {
                                            setPending(null);
                                            game.newRound();
                                        }}
                                        className='flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-4 py-3 font-semibold text-ink-950 shadow-xl transition hover:bg-emerald-300 active:scale-[0.98]'
                                    >
                                        <Shuffle className='size-4' /> Next round
                                    </button>
                                )}
                            </div>
                        ) : (
                            <button
                                type='button'
                                onClick={submit}
                                disabled={!location}
                                className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 font-semibold shadow-xl transition active:scale-[0.98] ${
                                    pending
                                        ? 'bg-emerald-400 text-ink-950 shadow-emerald-500/25 hover:bg-emerald-300'
                                        : 'glass text-slate-300'
                                } ${shake ? 'animate-shake' : ''}`}
                            >
                                {pending ? <Check className='size-5' /> : <MapPin className='size-5' />}
                                {pending ? `Lock in guess ${guesses.length + 1}` : 'Click the map to drop a pin'}
                                {pending && (
                                    <kbd className='ml-1 hidden rounded-md bg-ink-950/15 px-1.5 py-0.5 text-[11px] font-semibold sm:inline'>
                                        Enter
                                    </kbd>
                                )}
                            </button>
                        )}
                    </div>
                </section>

                <GuessGrid guesses={guesses} hardMode={hardMode} units={settings.units} />
            </aside>

            <ResultModal
                open={resultOpen && finished}
                onClose={() => setResultOpen(false)}
                game={game}
                mode={mode}
                stats={stats}
                units={settings.units}
                onShare={share}
                copied={copied}
                onPractice={() => {
                    setResultOpen(false);
                    setPending(null);
                    if (mode === 'practice') game.newRound();
                    else onPractice();
                }}
            />
        </main>
    );
}
