import { ChartColumn, CircleHelp, Settings } from 'lucide-react';

export function Logo({ className = 'size-8' }) {
    return (
        <svg viewBox='0 0 64 64' className={className} aria-hidden>
            <defs>
                <linearGradient id='logo-g' x1='0' y1='0' x2='1' y2='1'>
                    <stop offset='0' stopColor='#34d399' />
                    <stop offset='1' stopColor='#0ea5e9' />
                </linearGradient>
            </defs>
            <rect width='64' height='64' rx='16' fill='#0f1729' />
            <circle cx='32' cy='32' r='19' fill='none' stroke='url(#logo-g)' strokeWidth='4' />
            <path d='M32 15 38 32 32 49 26 32Z' fill='url(#logo-g)' />
            <path d='M32 15 38 32H26Z' fill='#f8fafc' />
        </svg>
    );
}

function IconButton({ label, onClick, children }) {
    return (
        <button
            type='button'
            onClick={onClick}
            aria-label={label}
            title={label}
            className='grid size-10 place-items-center rounded-xl text-slate-400 transition hover:bg-white/[0.07] hover:text-white'
        >
            {children}
        </button>
    );
}

export default function Header({ mode, onModeChange, day, onHelp, onStats, onSettings }) {
    const tabs = [
        ['daily', `Daily #${day.toLocaleString('en-US')}`],
        ['practice', 'Practice'],
    ];
    return (
        <header className='flex h-16 shrink-0 items-center justify-between gap-3 px-3 sm:px-5'>
            <div className='flex items-center gap-2.5'>
                <Logo />
                <h1 className='hidden font-display text-xl font-bold tracking-tight sm:block'>
                    Geo<span className='text-gradient'>Wordle</span>
                </h1>
            </div>

            <nav className='flex rounded-2xl border border-white/[0.06] bg-white/[0.03] p-1' aria-label='Game mode'>
                {tabs.map(([value, label]) => (
                    <button
                        key={value}
                        type='button'
                        onClick={() => onModeChange(value)}
                        aria-pressed={mode === value}
                        className={`rounded-xl px-3 py-1.5 text-sm font-semibold whitespace-nowrap transition sm:px-4 ${
                            mode === value
                                ? 'bg-white text-ink-950 shadow'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        {label}
                    </button>
                ))}
            </nav>

            <div className='flex items-center'>
                <IconButton label='How to play' onClick={onHelp}>
                    <CircleHelp className='size-5' />
                </IconButton>
                <IconButton label='Statistics' onClick={onStats}>
                    <ChartColumn className='size-5' />
                </IconButton>
                <IconButton label='Settings' onClick={onSettings}>
                    <Settings className='size-5' />
                </IconButton>
            </div>
        </header>
    );
}
