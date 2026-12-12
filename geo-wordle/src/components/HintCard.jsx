import { Compass, Flag, Globe2, Lock, Target } from 'lucide-react';
import { DIRECTIONS, formatDistance } from '../lib/geo';
import { CLUES } from '../lib/game';
import { tierColor } from '../lib/theme';
import { DirectionArrow } from './GuessGrid';

const CLUE_ICONS = { continent: Globe2, country: Flag };

function ClueChip({ clue, location, misses, finished }) {
    const Icon = CLUE_ICONS[clue.id];
    const value = location?.[clue.id];
    const unlocked = finished || misses >= clue.after;
    if (unlocked && !value) return null; // e.g. country unknown (no Geocoding API)
    return (
        <div
            className={`flex min-w-0 flex-1 items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                unlocked
                    ? 'animate-pop border-emerald-400/30 bg-emerald-400/10 text-emerald-100'
                    : 'border-white/[0.06] bg-white/[0.03] text-slate-500'
            }`}
            title={unlocked ? undefined : `Unlocks after ${clue.after} missed guesses`}
        >
            {unlocked ? <Icon className='size-3.5 shrink-0' /> : <Lock className='size-3.5 shrink-0' />}
            <div className='min-w-0'>
                <div className='text-[10px] font-semibold tracking-wider uppercase opacity-70'>{clue.label}</div>
                <div className='truncate font-semibold'>{unlocked ? value : `After miss ${clue.after}`}</div>
            </div>
        </div>
    );
}

export default function HintCard({ status, guesses, location, hardMode, units, loading }) {
    const last = guesses[guesses.length - 1];
    const misses = guesses.filter((g) => g.tier.id !== 'found').length;
    const finished = status !== 'playing';
    const place = [location?.place, location?.country].filter(Boolean).join(', ');

    let icon;
    let title;
    let subtitle;
    if (loading) {
        icon = <Compass className='size-6 animate-spin text-slate-400 [animation-duration:3s]' />;
        title = 'Finding a location…';
        subtitle = 'Spinning the globe for a Street View spot.';
    } else if (status === 'won') {
        icon = <Target className='size-6 text-emerald-300' />;
        title = `Found it in ${guesses.length}!`;
        subtitle = `${formatDistance(last.distance, units)} from the spot${place ? `, ${place}` : ''}.`;
    } else if (status === 'lost') {
        icon = <Flag className='size-6 text-rose-300' />;
        title = 'Out of guesses';
        subtitle = place ? `It was ${place}.` : 'The answer is now on the map.';
    } else if (!last) {
        icon = <Globe2 className='size-6 text-sky-300' />;
        title = 'Where in the world are you?';
        subtitle = 'Look around, then drop a pin. Miss and you get a compass hint.';
    } else {
        const color = tierColor(last, hardMode);
        icon = <DirectionArrow direction={last.direction} color={color} className='size-7' />;
        title = `Head ${DIRECTIONS[last.direction].name}`;
        subtitle = hardMode
            ? 'Hard mode: direction only.'
            : `${formatDistance(last.distance, units)} away · ${last.tier.label}`;
    }

    const ringColor = last && status === 'playing' ? tierColor(last, hardMode) : null;

    return (
        <section className='glass rounded-2xl p-3.5'>
            <div className='flex items-center gap-3.5' key={`${status}-${guesses.length}`}>
                <div
                    className='grid size-12 shrink-0 animate-pop place-items-center rounded-2xl border bg-white/[0.04]'
                    style={{
                        borderColor: ringColor ? `${ringColor}66` : 'rgb(255 255 255 / 0.08)',
                        boxShadow: ringColor ? `0 0 24px -6px ${ringColor}` : undefined,
                    }}
                >
                    {icon}
                </div>
                <div className='min-w-0 animate-fade-in'>
                    <h2 className='font-display text-lg leading-tight font-semibold text-white'>{title}</h2>
                    <p className='mt-0.5 text-sm text-slate-400'>{subtitle}</p>
                </div>
            </div>
            {!loading && (
                <div className='mt-3 flex gap-2'>
                    {CLUES.map((clue) => (
                        <ClueChip
                            key={clue.id}
                            clue={clue}
                            location={location}
                            misses={misses}
                            finished={finished}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}
