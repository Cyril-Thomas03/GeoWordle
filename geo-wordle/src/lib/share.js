import { DIRECTIONS, formatDistance } from './geo';
import { MAX_GUESSES } from './storage';

/** Wordle-style spoiler-free summary of a finished game. */
export function shareText({ mode, day, guesses, won, hardMode, units, url }) {
    const title =
        mode === 'daily' ? `GeoWordle #${day.toLocaleString('en-US')}` : 'GeoWordle Practice';
    const score = `${won ? guesses.length : 'X'}/${MAX_GUESSES}${hardMode ? '*' : ''}`;
    const rows = guesses.map((g) => {
        if (g.tier.id === 'found') return `${g.tier.emoji} 🎯`;
        const arrow = DIRECTIONS[g.direction].emoji;
        return hardMode
            ? `⬛ ${arrow}`
            : `${g.tier.emoji} ${arrow} ${formatDistance(g.distance, units)}`;
    });
    return [`${title} ${score} 🌍`, '', ...rows, '', url].filter((l) => l != null).join('\n');
}
