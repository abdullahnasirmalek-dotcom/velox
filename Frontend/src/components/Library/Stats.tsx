import loadPreferences from '../../utils/loadPreferences'
import { useState, useEffect } from 'react'

type StatsProps = {
    refreshKey: number
}

type DashboardData = {
    stats: {
        totalWordsProcessed: number
        hoursSaved: string
        averageSpeed?: number
    }
    library: unknown[]
}

export default function Stats({ refreshKey }: StatsProps) {
    const [data, setData] = useState<DashboardData | null>(null)
    const [error, setError] = useState('')

    useEffect(() => {
        let cancelled = false

        async function fetchLibrary() {
            try {
                const result = await loadPreferences()
                if (!cancelled) {
                    setData(result)
                }
            } catch (error) {
                if (!cancelled) {
                    setError(
                        error instanceof Error && error.message ?
                            error.message : 'Could not load library.')
                }
            }
        }

        fetchLibrary()

        return () => {
            cancelled = true
        }
    }, [refreshKey])

    if (error) {
        return <p role="alert">{error}</p>
    }

    if (!data) {
        return <p role="status">Loading stats...</p>
    }

    const totalWordsProcessed = data.stats?.totalWordsProcessed ?? 0
    const hoursSaved = data.stats?.hoursSaved ?? 0
    const libraryItems = data.library?.length ?? 0
    const averageSpeed = data.stats?.averageSpeed ?? 0

    const cards = {
        "Total Words Read": "#38BDF8",
        "Time Saved": "#C084FC",
        "Average Speed": "#34D399",
        "Library Items": "#fbbf24"
    }

    const titleCards = {
        "Total Words Read": totalWordsProcessed,
        "Time Saved": `${hoursSaved} hrs`,
        "Average Speed": `${averageSpeed} WPM`,
        "Library Items": libraryItems
    }

    return (
        <>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {(Object.keys(cards) as (keyof typeof cards)[]).map(card => (
                    <div key={card} className="card bg-[#0F172ACC] p-4 border-[#1E293B] border rounded-xl flex flex-col gap-2">
                        <p className="uppercase font-jetbrains text-sm">{card}</p>
                        <h3 style={{ color: cards[card] }} className="font-jetbrains text-xl font-bold">{titleCards[card]}</h3>
                    </div>
                ))}
            </div>
        </>
    )
}