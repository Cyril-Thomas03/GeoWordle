import { KeyRound, RefreshCw, WifiOff } from 'lucide-react';
import { Logo } from './Header';

const COPY = {
    'missing-key': {
        icon: KeyRound,
        title: 'Add a Google Maps API key',
        body: 'GeoWordle uses Google Street View, which needs an API key. It takes about two minutes to set up.',
    },
    'auth-error': {
        icon: KeyRound,
        title: 'Google rejected the API key',
        body: 'The key is invalid, has billing disabled, or doesn\'t allow this website. Check it in the Google Cloud console.',
    },
    'network-error': {
        icon: WifiOff,
        title: 'Couldn\'t reach Google Maps',
        body: 'Check your connection (or ad blocker) and try again.',
    },
};

export default function SetupScreen({ reason }) {
    const { icon: Icon, title, body } = COPY[reason] ?? COPY['network-error'];
    const showSteps = reason !== 'network-error';
    return (
        <div className='grid min-h-full place-items-center p-6'>
            <div className='glass w-full max-w-lg animate-rise rounded-3xl p-8'>
                <div className='flex items-center gap-3'>
                    <Logo className='size-10' />
                    <span className='font-display text-2xl font-bold'>
                        Geo<span className='text-gradient'>Wordle</span>
                    </span>
                </div>
                <div className='mt-8 flex items-center gap-3'>
                    <span className='grid size-10 place-items-center rounded-xl bg-amber-400/10 text-amber-300'>
                        <Icon className='size-5' />
                    </span>
                    <h2 className='font-display text-xl font-semibold'>{title}</h2>
                </div>
                <p className='mt-3 text-slate-400'>{body}</p>

                {showSteps && (
                    <ol className='mt-6 list-decimal space-y-3 pl-5 text-sm text-slate-300 marker:text-slate-500'>
                        <li>
                            Create a key in the{' '}
                            <a
                                className='text-sky-300 underline-offset-2 hover:underline'
                                href='https://console.cloud.google.com/google/maps-apis/credentials'
                                target='_blank'
                                rel='noreferrer'
                            >
                                Google Cloud console
                            </a>{' '}
                            and enable the <b>Maps JavaScript API</b> (and optionally the <b>Geocoding API</b> for
                            country clues).
                        </li>
                        <li>
                            Put it in <code className='rounded bg-white/10 px-1.5 py-0.5'>geo-wordle/.env.local</code>:
                            <pre className='mt-2 overflow-x-auto rounded-xl bg-ink-950 p-3 text-xs text-emerald-300'>
                                VITE_GOOGLE_MAPS_API_KEY=your-key-here
                            </pre>
                        </li>
                        <li>Restart the dev server.</li>
                    </ol>
                )}

                <button
                    type='button'
                    onClick={() => window.location.reload()}
                    className='mt-8 flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 font-semibold text-ink-950 transition hover:bg-slate-200'
                >
                    <RefreshCw className='size-4' /> Try again
                </button>
            </div>
        </div>
    );
}
