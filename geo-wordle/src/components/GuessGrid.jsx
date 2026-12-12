import { ArrowUp, Target } from 'lucide-react';
import { DIRECTIONS, formatDistance } from '../lib/geo';
import { MAX_GUESSES } from '../lib/game';
import { tierColor } from '../lib/theme';

export function DirectionArrow({ direction, color, className = 'size-4' }) {
    return (
        <ArrowUp
            className={className}
            style={{ transform: `rotate(${direction * 45}deg)`, color }}
            strokeWidth={2.75}
            aria-label={DIRECTIONS[direction].name}
        />
    );
}

export function GuessRow({ guess, index, hardMode, units, animate = true }) {
    const color = tierColor(guess, hardMode);
    const found = guess.tier.id === 'found';
    return (
        <li
            className={`grid h-10 grid-cols-[1.75rem_1fr_auto_auto] items-center gap-2 rounded-xl border px-2 text-sm font-semibold ${animate ? 'animate-flip-in' : ''}`}
            style={{
                borderColor: `${color}55`,
                background: `linear-gradient(90deg, ${color}2e, ${color}0f)`,
            }}
        >
            <span
                className='grid size-6 place-items-center rounded-lg font-display text-xs text-ink-950'
                style={{ background: color }}
            >
                {index + 1}
            </span>
            <span className='truncate tabular-nums text-slate-100'>
                {found
                    ? 'Found it!'
                    : hardMode
                      ? DIRECTIONS[guess.direction].name
                      : formatDistance(guess.distance, units)}
            </span>
            <span className='flex items-center gap-1.5 text-xs font-medium text-slate-300'>
                {!found && !hardMode && <span className='hidden sm:inline'>{guess.tier.label}</span>}
            </span>
            <span className='flex items-center justify-end gap-1.5'>
                {found ? (
                    <Target className='size-4' style={{ color }} strokeWidth={2.75} />
                ) : (
                    <>
                        {!hardMode && (
                            <span className='text-xs tabular-nums text-slate-300'>{guess.proximity}%</span>
                        )}
                        <DirectionArrow direction={guess.direction} color={color} />
                    </>
                )}
            </span>
        </li>
    );
}

/** Wordle-style board: one row per guess, empty slots for the rest. */
export default function GuessGrid({ guesses, hardMode, units }) {
    const empty = Math.max(0, MAX_GUESSES - guesses.length);
    return (
        <ol className='flex flex-col gap-1.5'>
            {guesses.map((g, i) => (
                <GuessRow key={i} guess={g} index={i} hardMode={hardMode} units={units} />
            ))}
            {Array.from({ length: empty }, (_, i) => (
                <li
                    key={`empty-${i}`}
                    className='grid h-10 grid-cols-[1.75rem_1fr] items-center gap-2 rounded-xl border border-dashed border-white/10 px-2 text-sm text-slate-600'
                >
                    <span className='grid size-6 place-items-center rounded-lg bg-white/5 font-display text-xs'>
                        {guesses.length + i + 1}
                    </span>
                </li>
            ))}
        </ol>
    );
}
