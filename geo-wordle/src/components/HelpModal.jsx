import { Compass, Eye, MapPin, Target } from 'lucide-react';
import Modal from './Modal';
import { GuessRow } from './GuessGrid';
import { scoreGuess, WIN_RADIUS_KM, MAX_GUESSES, CLUES } from '../lib/game';
import { formatDistance, TIERS } from '../lib/geo';
import { TIER_COLORS } from '../lib/theme';

// Example: the answer is Lisbon.
const ANSWER = { lat: 38.72, lng: -9.14 };
const EXAMPLES = [
    { lat: 52.37, lng: 4.9 }, // Amsterdam
    { lat: 40.42, lng: -3.7 }, // Madrid
    { lat: 38.6, lng: -9.0 }, // just outside Lisbon
].map((p) => scoreGuess(p, ANSWER));

const STEPS = [
    { icon: Eye, text: 'Look around the Street View. Click the arrows to move.' },
    { icon: MapPin, text: 'Drop a pin on the map and lock in your guess.' },
    { icon: Compass, text: 'Miss, and you get the distance plus an arrow pointing toward the answer.' },
    { icon: Target, text: `Land within ${WIN_RADIUS_KM} km to win. You have ${MAX_GUESSES} guesses.` },
];

export default function HelpModal({ open, onClose, units }) {
    return (
        <Modal open={open} onClose={onClose} title='How to play' wide>
            <ol className='space-y-2.5'>
                {STEPS.map(({ icon: Icon, text }, i) => (
                    <li key={i} className='flex items-start gap-3 text-sm text-slate-300'>
                        <span className='grid size-7 shrink-0 place-items-center rounded-lg bg-emerald-400/10 text-emerald-300'>
                            <Icon className='size-4' />
                        </span>
                        <span className='pt-1'>{text}</span>
                    </li>
                ))}
            </ol>

            <h3 className='mt-6 mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase'>
                Example: the answer is Lisbon
            </h3>
            <ol className='flex flex-col gap-1.5'>
                {EXAMPLES.map((g, i) => (
                    <GuessRow key={i} guess={g} index={i} units={units} animate={false} />
                ))}
            </ol>
            <p className='mt-2 text-xs text-slate-400'>
                Arrows follow the map: a straight line on the map from your guess points toward the answer.
                The map also shades a wedge from each miss.
            </p>

            <h3 className='mt-6 mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase'>Temperature</h3>
            <div className='flex flex-wrap gap-1.5'>
                {TIERS.slice(1).map((t, i, arr) => (
                    <span
                        key={t.id}
                        className='rounded-lg px-2 py-1 text-xs font-semibold'
                        style={{ background: `${TIER_COLORS[t.id]}22`, color: TIER_COLORS[t.id] }}
                    >
                        {t.label}{' '}
                        <span className='font-normal opacity-70'>
                            {t.max === Infinity ? `${formatDistance(arr[i - 1].max, units)}+` : `< ${formatDistance(t.max, units)}`}
                        </span>
                    </span>
                ))}
            </div>

            <h3 className='mt-6 mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase'>Bonus clues</h3>
            <p className='text-sm text-slate-300'>
                {CLUES.map((c) => `${c.label} after ${c.after} misses`).join(' · ')}.
            </p>
            <p className='mt-4 rounded-xl bg-white/[0.04] p-3 text-xs text-slate-400'>
                Everyone gets the same <span className='text-slate-200'>Daily</span> location, and a new one
                drops at midnight. <span className='text-slate-200'>Practice</span> gives you unlimited random rounds.
            </p>
        </Modal>
    );
}
