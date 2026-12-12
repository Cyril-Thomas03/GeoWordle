import Modal from './Modal';

export function StatsSummary({ stats }) {
    const winPct = stats.played ? Math.round((stats.wins / stats.played) * 100) : 0;
    const items = [
        ['Played', stats.played],
        ['Win %', winPct],
        ['Streak', stats.currentStreak],
        ['Best', stats.maxStreak],
    ];
    return (
        <div className='grid grid-cols-4 gap-2'>
            {items.map(([label, value]) => (
                <div key={label} className='rounded-2xl bg-white/[0.04] py-3 text-center'>
                    <div className='font-display text-2xl font-bold text-white tabular-nums'>{value}</div>
                    <div className='text-[11px] font-medium tracking-wide text-slate-400 uppercase'>{label}</div>
                </div>
            ))}
        </div>
    );
}

export function Distribution({ stats, highlight }) {
    const max = Math.max(1, ...stats.distribution);
    return (
        <div className='space-y-1.5'>
            {stats.distribution.map((count, i) => {
                const active = highlight === i + 1;
                return (
                    <div key={i} className='flex items-center gap-2 text-sm'>
                        <span className='w-3 font-display font-semibold text-slate-400'>{i + 1}</span>
                        <div className='h-6 flex-1'>
                            <div
                                className={`flex h-full min-w-7 items-center justify-end rounded-md px-2 text-xs font-bold transition-all duration-700 ${
                                    active ? 'bg-emerald-400 text-ink-950' : 'bg-white/10 text-slate-300'
                                }`}
                                style={{ width: `${(count / max) * 100}%` }}
                            >
                                {count}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

export default function StatsModal({ open, onClose, stats }) {
    return (
        <Modal open={open} onClose={onClose} title='Statistics'>
            <StatsSummary stats={stats} />
            <h3 className='mt-6 mb-3 text-xs font-semibold tracking-wider text-slate-400 uppercase'>
                Guess distribution
            </h3>
            <Distribution stats={stats} />
            <p className='mt-4 text-xs text-slate-500'>Only Daily puzzles count toward your stats.</p>
        </Modal>
    );
}
