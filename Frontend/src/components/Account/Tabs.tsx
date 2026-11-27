import { useEffect, useState } from "react"

const orpColors = [
    { name: 'Light gray', value: '#E5E3E3' },
    { name: 'Sky blue', value: '#38BDF8' },
    { name: 'Red', value: '#EF4444' },
    { name: 'Emerald', value: '#34D399' },
    { name: 'Purple', value: '#A855F7' }
]

type Progress = {
    _id: string,
    wpmUsed?: number,
    lastReadAt?: string,
    updatedAt?: string
}

export default function Tabs() {
    const tabs = { 'Reading Analytics': 'overview', 'Engine Defaults': 'engine', 'Milestones': 'badges'}
    const [activeTab, setActiveTab] = useState('overview');
    const [defaultWPM, setDefaultWPM] = useState(300)
    const [orpColor, setOrpColor] = useState('#E5E3E3')
    const [preferencesLoaded, setPreferencesLoaded] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [status, setStatus] = useState('')
    const [progressRecords, setProgressRecords] = useState<Progress[]>([])

    useEffect(() => {
        let cancelled = false

        async function loadPreferences() {
            try {
                const response = await fetch('http://localhost:5500/api/dashboard', {
                    credentials: 'include'
                })
                const data = await response.json()

                if (!response.ok || !data.success) {
                    throw new Error(data.message || data.error || 'Could not load preferences.')
                }

                if (!cancelled) {
                    setDefaultWPM(data.user.defaultWPM)
                    setOrpColor(data.user.orpColor)
                    setProgressRecords(Array.isArray(data.progress) ? data.progress : [])
                    setPreferencesLoaded(true)
                }
            } catch (error) {
                if (!cancelled) {
                    setStatus(error instanceof Error ? error.message : 'Could not load preferences.')
                }
            }
        }

        loadPreferences()
        return () => {
            cancelled = true
        }
    }, [])

    async function savePreferences() {
        setIsSaving(true)
        setStatus('')

        try {
            const response = await fetch('http://localhost:5500/api/dashboard/preferences', {
                method: 'PATCH',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ defaultWPM, orpColor }) 
            })
            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || data.error || 'Could not save preferences.')
            }

            setDefaultWPM(data.user.defaultWPM)
            setOrpColor(data.user.orpColor)
            setStatus('Preferences saved.')
        } catch (error) {
            setStatus(error instanceof Error ? error.message : 'Could not save preferences.')
        } finally {
            setIsSaving(false)
        }
    }

    const velocitySessions = [...progressRecords]
        .filter((progress: Progress) => Number(progress.wpmUsed) > 0)
        .sort((a: Progress, b: Progress) => {
            const aTime = new Date(a.lastReadAt || a.updatedAt || 0).getTime()
            const bTime = new Date(b.lastReadAt || b.updatedAt || 0).getTime()
            return aTime - bTime
        })
        .slice(-7)

    const maxVelocity = Math.max(300, ...velocitySessions.map((progress: Progress) => Number(progress.wpmUsed) || 0))
    const velocityChange = velocitySessions.length > 1
        ? Math.round(
            ((Number(velocitySessions[velocitySessions.length - 1].wpmUsed) - Number(velocitySessions[0].wpmUsed))
                / Number(velocitySessions[0].wpmUsed || 1)) * 100
        )
        : 0

    return (
        <>
            <div role="tablist" aria-label="Account settings" className="flex gap-6 font-medium text-xs sm:text-sm border-b border-slate-800/80 items-center justify-center">
                {Object.entries(tabs).map(([label, tabId]) => (
                    <button
                        key={tabId}
                        id={`accTab-${tabId}`}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === tabId}
                        aria-controls={`accContent-${tabId}`}
                        onClick={() => setActiveTab(tabId)}
                        className={`account-subtab text-center items-center flex pb-3 transition-all cursor-pointer ${activeTab === tabId
                                ? 'active text-sky-400 border-b-2 border-sky-400'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                    >
                        {label}
                    </button>
                ))}
            </div>
            <div id="accContent-overview" role="tabpanel" aria-labelledby="accTab-overview" className={`grid-cols-1 md:grid-cols-3 gap-6 ${activeTab === 'overview' ? 'grid' : 'hidden'}`}>
                <div className="md:col-span-2 space-y-6">
                    <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 backdrop-blur-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h3 className="text-sm sm:text-base font-semibold text-white">Velocity Trend</h3>
                                <p className="text-xs text-slate-400">WPM progression calculated across completed sessions</p>
                            </div>
                                <span className="text-[11px] font-mono bg-sky-500/10 text-sky-400 px-2.5 py-1 rounded-md border border-sky-500/20">
                                    {velocitySessions.length > 1
                                        ? `${velocityChange >= 0 ? '+' : ''}${velocityChange}% speed`
                                        : 'Live sessions'}
                                </span>
                        </div>
                            <div className="h-44 w-full flex items-end gap-3 pt-6 pb-2 px-2 border-b border-slate-800/60">
                                {velocitySessions.length ? velocitySessions.map((progress: Progress, position) => {
                                    const wpm = Number(progress.wpmUsed) || 0
                                    const date = new Date(progress.lastReadAt || progress.updatedAt || 0)
                                    const label = Number.isNaN(date.getTime())
                                        ? `S${position + 1}`
                                        : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                                    const height = Math.max(8, Math.round((wpm / maxVelocity) * 100))

                                    return (
                                        <div key={progress._id || position} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                                            <span className="text-[10px] font-mono text-slate-500">{wpm}</span>
                                            <div
                                                className="w-full bg-linear-to-t from-slate-800 to-sky-500/80 rounded-t-md"
                                                style={{ height: `${height}%` }}
                                            />
                                            <span className="text-xs text-slate-400 font-mono">{label}</span>
                                        </div>
                                    )
                                }) : (
                                    <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
                                        No reading sessions yet
                                    </div>
                                )}
                        </div>
                    </div>
                </div>

                
            </div>
            <div
                id="accContent-engine"
                role="tabpanel"
                aria-labelledby="accTab-engine"
                hidden={activeTab !== 'engine'}
                className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 backdrop-blur-sm max-w-2xl space-y-6"
            >
                <div>
                    <h3 className="text-base font-semibold text-white">
                        RSVP Engine Configuration
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                        Default launch specs for the reader canvas.
                    </p>
                </div>
                <div className="space-y-6 pt-2">
                    <div className="space-y-2">
                        <div className="flex justify-between text-xs">
                            <label className="text-slate-300 font-medium">
                                Default Reading Speed
                            </label>
                            <span className="font-mono text-sky-400 font-bold">{defaultWPM} WPM</span>
                        </div>
                        <input
                            type="range"
                            min={100}
                            max={1000}
                            value={defaultWPM}
                            onChange={(e) => setDefaultWPM(Number(e.target.value))}
                            step={25}
                            disabled={!preferencesLoaded || isSaving}
                            className="w-full accent-sky-400 bg-slate-800 h-2 rounded-lg cursor-pointer"
                        />
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-800/80">
                        <div>
                            <h4 className="text-xs font-medium text-slate-200">
                                ORP Focal Highlight Color
                            </h4>
                            <p className="text-[11px] text-slate-400">
                                Accent color used for the focal character
                            </p>
                        </div>
                        <div className="flex gap-2">
                            {orpColors.map(({ name, value }) => (
                                <button
                                    key={value}
                                    type="button"
                                    aria-label={`Set ORP color to ${name}`}
                                    aria-pressed={orpColor.toLowerCase() === value.toLowerCase()}
                                    disabled={!preferencesLoaded || isSaving}
                                    className={`orp-color w-6 h-6 rounded-full border-2 transition-transform ${orpColor.toLowerCase() === value.toLowerCase()
                                            ? 'border-white scale-110'
                                            : 'border-transparent'
                                        } ${preferencesLoaded && !isSaving ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}
                                    style={{ backgroundColor: value }}
                                    onClick={() => setOrpColor(value)}
                                />
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-800/80 pt-4">
                        <p role="status" aria-live="polite" className={`text-xs ${status.includes('saved') ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {preferencesLoaded && !status ? 'Changes are saved when you apply them.' : status}
                        </p>
                        <button
                            type="button"
                            onClick={savePreferences}
                            disabled={!preferencesLoaded || isSaving}
                            className="rounded-lg bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isSaving ? 'Saving…' : 'Save preferences'}
                        </button>
                    </div>
                </div>
            </div>
            <div
                id="accContent-badges"
                role="tabpanel"
                aria-labelledby="accTab-badges"
                className={`grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 ${activeTab === 'badges' ? 'grid' : 'hidden'}`}
            >
                <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 text-white flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={24}
                            height={24}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            data-lucide="zap"
                            aria-hidden="true"
                            className="lucide lucide-zap w-5 h-5"
                        >
                            <path d="M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z" />
                        </svg>
                    </div>
                    <div>
                        <h4 className="font-semibold text-xs">Sub-Vocalization Breaker</h4>
                        <p className="text-[11px] text-slate-400 mt-1">
                            Sustained 500+ WPM for 15 mins continuous.
                        </p>
                    </div>
                </div>
                <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 text-white flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={24}
                            height={24}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            data-lucide="award"
                            aria-hidden="true"
                            className="lucide lucide-award w-5 h-5"
                        >
                            <path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526" />
                            <circle cx={12} cy={8} r={6} />
                        </svg>
                    </div>
                    <div>
                        <h4 className="font-semibold text-xs">Centurion Reader</h4>
                        <p className="text-[11px] text-slate-400 mt-1">
                            Completed 100 RSVP reading sessions.
                        </p>
                    </div>
                </div>
                <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 text-white flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={24}
                            height={24}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            data-lucide="book-open"
                            aria-hidden="true"
                            className="lucide lucide-book-open w-5 h-5"
                        >
                            <path d="M12 5v16" />
                            <path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z" />
                        </svg>
                    </div>
                    <div>
                        <h4 className="font-semibold text-xs">Information Sponge</h4>
                        <p className="text-[11px] text-slate-400 mt-1">
                            Processed over 100,000 words.
                        </p>
                    </div>
                </div>
            </div>
            <div id="accContent-security" role="tabpanel" aria-labelledby="accTab-security" hidden={activeTab !== 'security'} className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 backdrop-blur-sm max-w-2xl space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/50 border border-slate-800">
                    <div className="flex items-center gap-3">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="key" aria-hidden="true" className="lucide lucide-key w-4 h-4 text-slate-400"><path d="m2 21 9.6-9.6"></path><path d="m7.5 15.5 2.3 2.3a1 1 0 0 1 0 1.4l-2.1 2.1a1 1 0 0 1-1.4 0L4 19"></path><circle cx="15.5" cy="7.5" r="5.5"></circle></svg>
                        <div>
                            <p className="text-xs font-medium text-slate-200">Auth JWT Status</p>
                            <p className="text-[11px] text-slate-500">Bearer Token Active</p>
                        </div>
                    </div>
                    <button type="button" onClick={() => window.alert('Session Token Validated.')} className="px-3 py-1.5 text-xs font-semibold bg-slate-800 text-slate-200 rounded-lg hover:bg-slate-700">Verify</button>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/50 border border-slate-800">
                    <div className="flex items-center gap-3">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="download" aria-hidden="true" className="lucide lucide-download w-4 h-4 text-sky-400"><path d="M12 15V3"></path><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="m7 10 5 5 5-5"></path></svg>
                        <div>
                            <p className="text-xs font-medium text-slate-200">Export Library Data</p>
                            <p className="text-[11px] text-slate-500">Download documents as JSON</p>
                        </div>
                    </div>
                    <button type="button" onClick={() => window.alert('Exporting JSON data...')} className="px-3 py-1.5 text-xs font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/30 rounded-lg hover:bg-sky-500/20">Export</button>
                </div>
            </div>
        </>
    )
}