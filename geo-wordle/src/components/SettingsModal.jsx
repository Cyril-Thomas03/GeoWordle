import Modal from './Modal';

function Row({ title, description, children }) {
    return (
        <div className='flex items-center justify-between gap-4 border-b border-white/[0.06] py-4 last:border-0'>
            <div>
                <div className='font-medium text-slate-100'>{title}</div>
                <div className='text-sm text-slate-400'>{description}</div>
            </div>
            {children}
        </div>
    );
}

function Toggle({ checked, onChange, disabled, label }) {
    return (
        <button
            type='button'
            role='switch'
            aria-checked={checked}
            aria-label={label}
            disabled={disabled}
            onClick={() => onChange(!checked)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition disabled:opacity-40 ${
                checked ? 'bg-emerald-400' : 'bg-white/15'
            }`}
        >
            <span
                className={`absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform ${
                    checked ? 'translate-x-5' : ''
                }`}
            />
        </button>
    );
}

function Segmented({ value, options, onChange }) {
    return (
        <div className='flex rounded-xl bg-white/[0.06] p-1'>
            {options.map(([v, label]) => (
                <button
                    key={v}
                    type='button'
                    onClick={() => onChange(v)}
                    className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                        value === v ? 'bg-white text-ink-950 shadow' : 'text-slate-400 hover:text-white'
                    }`}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}

export default function SettingsModal({ open, onClose, settings, onChange, hardModeLocked }) {
    return (
        <Modal open={open} onClose={onClose} title='Settings'>
            <Row
                title='Hard mode'
                description={
                    hardModeLocked
                        ? 'Can only change before your first guess.'
                        : 'Hints show direction only, no distance or temperature.'
                }
            >
                <Toggle
                    label='Hard mode'
                    checked={settings.hardMode}
                    disabled={hardModeLocked}
                    onChange={(hardMode) => onChange({ ...settings, hardMode })}
                />
            </Row>
            <Row title='Distance units' description='Used for hints and sharing.'>
                <Segmented
                    value={settings.units}
                    options={[
                        ['km', 'km'],
                        ['mi', 'mi'],
                    ]}
                    onChange={(units) => onChange({ ...settings, units })}
                />
            </Row>
        </Modal>
    );
}
