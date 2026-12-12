import { useEffect, useMemo, useState } from 'react';
import { Check, ExternalLink, Share2, Shuffle } from 'lucide-react';
import Modal from './Modal';
import { Distribution, StatsSummary } from './Stats';
import { msUntilTomorrow } from '../lib/daily';
import { formatDistance } from '../lib/geo';
import { MAX_GUESSES } from '../lib/game';

const CONFETTI_COLORS = ['#34d399', '#38bdf8', '#facc15', '#fb7185', '#a5b4fc', '#fb923c'];

function Confetti() {
    const pieces = useMemo(
        () =>
            Array.from({ length: 40 }, (_, i) => ({
                left: `${Math.random() * 100}%`,
                background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                animationDelay: `${Math.random() * 0.4}s`,
                '--dx': `${(Math.random() - 0.5) * 160}px`,
                '--rot': `${(Math.random() - 0.5) * 720}deg`,
            })),
        []
    );
    return (
        <div className='pointer-events-none absolute inset-x-0 top-0 h-80 overflow-hidden' aria-hidden>
            {pieces.map((style, i) => (
                <span key={i} className='confetti-piece' style={style} />
            ))}
        </div>
    );
}

function Countdown() {
    const [ms, setMs] = useState(msUntilTomorrow);
    useEffect(() => {
        const t = setInterval(() => {
            const left = msUntilTomorrow();
            setMs(left);
            if (left < 1000) window.location.reload();
        }, 1000);
        return () => clearInterval(t);
    }, []);
    const s = Math.floor(ms / 1000);
    const pad = (n) => String(n).padStart(2, '0');
    return (
        <span className='font-display text-2xl font-bold text-white tabular-nums'>
            {pad(Math.floor(s / 3600))}:{pad(Math.floor((s % 3600) / 60))}:{pad(s % 60)}
        </span>
    );
}

export default function ResultModal({ open, onClose, game, mode, stats, units, onShare, copied, onPractice }) {
    const { status, guesses, location } = game;
    const won = status === 'won';
    const closest = guesses.length ? Math.min(...guesses.map((g) => g.distance)) : 0;
    const place = [location?.place, location?.country].filter(Boolean).join(', ');
    const mapsUrl = location
        ? `https://www.google.com/maps/@?api=1&map_action=pano&pano=${location.pano}&viewpoint=${location.lat},${location.lng}`
        : null;

    return (
        <Modal open={open} onClose={onClose} title={mode === 'daily' ? `Daily #${game.day}` : 'Practice round'}>
            {won && <Confetti />}
            <div className='relative text-center'>
                <div className='mx-auto mb-2 grid size-16 animate-pop place-items-center rounded-3xl bg-white/[0.05] text-4xl'>
                    {won ? '🎯' : '🧭'}
                </div>
                <h3 className='font-display text-2xl font-bold text-white'>
                    {won ? ['Bullseye!', 'Brilliant!', 'Great job!', 'Nice!', 'Phew!', 'Just made it!'][guesses.length - 1] : 'So close!'}
                </h3>
                <p className='mt-1 text-sm text-slate-400'>
                    {won
                        ? `Found in ${guesses.length}/${MAX_GUESSES} guesses.`
                        : `Your closest guess was ${formatDistance(closest, units)} away.`}
                </p>
                {(place || mapsUrl) && (
                    <div className='mt-4 flex items-center justify-between gap-3 rounded-2xl bg-white/[0.04] px-4 py-3 text-left'>
                        <div className='min-w-0'>
                            <div className='text-[11px] font-semibold tracking-wider text-slate-500 uppercase'>
                                The location
                            </div>
                            <div className='truncate font-semibold text-slate-100'>
                                {place || location.continent}
                            </div>
                        </div>
                        {mapsUrl && (
                            <a
                                href={mapsUrl}
                                target='_blank'
                                rel='noreferrer'
                                className='flex shrink-0 items-center gap-1 text-sm font-medium text-sky-300 hover:text-sky-200'
                            >
                                Google Maps <ExternalLink className='size-3.5' />
                            </a>
                        )}
                    </div>
                )}
            </div>

            {mode === 'daily' && (
                <>
                    <div className='mt-5'>
                        <StatsSummary stats={stats} />
                    </div>
                    <div className='mt-5'>
                        <Distribution stats={stats} highlight={won ? guesses.length : null} />
                    </div>
                </>
            )}

            <div className='mt-6 flex items-center gap-3'>
                {mode === 'daily' && (
                    <div className='flex-1 text-center'>
                        <div className='text-[11px] font-semibold tracking-wider text-slate-500 uppercase'>
                            Next daily
                        </div>
                        <Countdown />
                    </div>
                )}
                <button
                    type='button'
                    onClick={onShare}
                    className='flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-4 py-3.5 font-semibold text-ink-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-300 active:scale-[0.98]'
                >
                    {copied ? <Check className='size-5' /> : <Share2 className='size-5' />}
                    {copied ? 'Copied!' : 'Share'}
                </button>
            </div>
            <button
                type='button'
                onClick={onPractice}
                className='mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 px-4 py-3 font-semibold text-slate-200 transition hover:bg-white/5'
            >
                <Shuffle className='size-4' />
                {mode === 'daily' ? 'Play a practice round' : 'New practice round'}
            </button>
        </Modal>
    );
}
