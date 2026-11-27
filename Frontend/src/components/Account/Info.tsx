import { useEffect, useState } from "react";

async function loadDashboardData() {
    const response = await fetch('http://localhost:5500/api/dashboard', {
        method: "GET",
        credentials: "include"
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
        throw new Error(data.message || data.error || 'Could not load dashboard data.');
    }

    return data;
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type HeroProps = {
    onSignedOut: () => void
}

type DashboardData = {
    user: {
        username: string
        email: string
        memberSince: string
        peakWPM: number
    }
    stats: {
        totalWordsProcessed: number
        hoursSaved: string
        streak: number
    }
}

export default function Hero({ onSignedOut }: HeroProps) {
    const [dashboard, setDashboard] = useState<DashboardData | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;

        async function fetchDashboard() {
            try {
                const data = await loadDashboardData();
                if (!cancelled) {
                    setDashboard(data);
                }
            } catch (error) {
                if (!cancelled) {
                    setError(error instanceof Error ? error.message : 'Could not load dashboard data.');
                }
            }
        }

        fetchDashboard();
        return () => {
            cancelled = true;
        };
    }, []);

    if (error) {
        return <p role="alert">{error}</p>;
    }

    if (!dashboard) {
        return <p role="status">Loading profile...</p>;
    }

    const { user, stats } = dashboard;
    const memberSince = new Date(user.memberSince);
    const memberSinceMonth = Number.isNaN(memberSince.getTime())
        ? ''
        : months[memberSince.getMonth()];

    const memberSinceDay = Number.isNaN(memberSince.getDate()) ? '' : (memberSince.getDate())

    return (
        <>
            <div className="relative overflow-hidden rounded-2xl bg-linear-to-r from-slate-900/90 via-slate-900/60 to-[#090D16] border border-slate-800 p-6 md:p-8 backdrop-blur-xl shadow-2xl">
                <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none"></div>
                <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="flex items-center gap-5">
                        <div className="relative">
                            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-linear-to-tr from-sky-400 to-indigo-500 p-0.5 shadow-lg shadow-sky-500/20">
                                <div className="w-full h-full bg-[#090D16] rounded-[14px] flex items-center justify-center font-mono font-bold text-sky-400 text-xl sm:text-2xl">
                                    VX
                                </div>
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#090D16] flex items-center justify-center" title="JWT Active">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="check" aria-hidden="true" className="lucide lucide-check w-3 h-3 text-slate-950"><path d="M20 6 9 17l-5-5"></path></svg>
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-white profile-username">{user.username}</h1>
                            </div>
                            <p className="profile-email text-slate-400 text-xs sm:text-sm mt-0.5 ">{user.email}</p>
                            <p className="text-[11px] text-slate-500 mt-1 font-mono">Member since {memberSinceMonth} {memberSinceDay}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto justify-end border-t md:border-t-0 border-slate-800/80 pt-4 md:pt-0">
                        <button
                            type="button"
                            onClick={async () => {
                                try {
                                    await fetch('http://localhost:5500/api/auth/logout', {
                                        method: 'POST',
                                        credentials: 'include'
                                    })
                                } finally {
                                    localStorage.removeItem('token')
                                    onSignedOut?.()
                                }
                            }}
                            className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-300 hover:text-rose-400 bg-slate-900 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/30 rounded-xl transition-all flex items-center gap-2 cursor-pointer"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="log-out" aria-hidden="true" className="lucide lucide-log-out w-4 h-4"><path d="m16 17 5-5-5-5"></path><path d="M21 12H9"></path><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path></svg>
                            <span>Sign Out</span>
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-800/60">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="zap" aria-hidden="true" className="lucide lucide-zap w-5 h-5"><path d="M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z"></path></svg>
                        </div>
                        <div>
                            <p className="text-[11px] font-medium text-slate-400">Peak WPM</p>
                            <p className="text-base sm:text-lg font-bold text-white font-mono"><span className="profile-peakWPM">{user.peakWPM}</span> <span className="text-xs text-slate-500 font-normal">WPM</span></p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="book-open" aria-hidden="true" className="lucide lucide-book-open w-5 h-5"><path d="M12 5v16"></path><path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z"></path></svg>
                        </div>
                        <div>
                            <p className="text-[11px] font-medium text-slate-400 ">Words Processed</p>
                            <p className="text-base sm:text-lg font-bold text-white font-mono profile-wordsProcessed">{stats.totalWordsProcessed}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="clock" aria-hidden="true" className="lucide lucide-clock w-5 h-5"><circle cx="12" cy="12" r="10"></circle><path d="M12 6v6l4 2"></path></svg>
                        </div>
                        <div>
                            <p className="text-[11px] font-medium text-slate-400">Hours Saved</p>
                            <p className="text-base sm:text-lg font-bold text-white font-mono"><span className="profile-hoursSaved">{stats.hoursSaved}</span> <span className="text-xs text-slate-500 font-normal">hrs</span></p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="flame" aria-hidden="true" className="lucide lucide-flame w-5 h-5"><path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"></path></svg>
                        </div>
                        <div>
                            <p className="text-[11px] font-medium text-slate-400">Streak</p>
                            <p className="text-base sm:text-lg font-bold text-white font-mono"><span className="profile-streak">{stats.streak}</span> <span className="text-xs text-slate-500 font-normal">days</span></p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}