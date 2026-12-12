import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children, wide = false }) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    if (!open) return null;
    return (
        <div
            className='fixed inset-0 z-50 grid animate-fade-in place-items-center overflow-y-auto bg-ink-950/70 p-4 backdrop-blur-sm'
            onMouseDown={(e) => e.target === e.currentTarget && onClose()}
            role='dialog'
            aria-modal='true'
            aria-label={title}
        >
            <div
                className={`relative w-full animate-rise overflow-hidden rounded-3xl border border-white/10 bg-ink-900/95 shadow-2xl shadow-black/50 ${
                    wide ? 'max-w-lg' : 'max-w-md'
                }`}
            >
                <div className='flex items-center justify-between px-6 pt-5'>
                    <h2 className='font-display text-xl font-semibold text-white'>{title}</h2>
                    <button
                        type='button'
                        onClick={onClose}
                        className='-mr-2 grid size-9 place-items-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white'
                        aria-label='Close'
                    >
                        <X className='size-5' />
                    </button>
                </div>
                <div className='px-6 pt-3 pb-6'>{children}</div>
            </div>
        </div>
    );
}
