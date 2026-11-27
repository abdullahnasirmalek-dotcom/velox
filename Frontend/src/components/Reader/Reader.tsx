import { useEffect, useMemo, useState } from 'react'
import Top from './Top'
import RSVPview from './RSVPview'
import ProgressBar from './ProgressBar'
import Player from './Player'
import EventKeys from './EventKeys'

type ReaderProps = {
    active: boolean,
    textID: string
}

type ReaderRequest = {
    textID: string,
    text: any,
    error: string
}

export default function Reader({ active, textID }: ReaderProps) {
    const [request, setRequest] = useState<ReaderRequest | null>(null)
    const [index, setIndex] = useState<number>(0)
    const [wpm, setWPM] = useState<number>(300)
    const [orpColor, setOrpColor] = useState<string>('#E5E3E3')
    const [playing, setPlaying] = useState<boolean>(false)
    const [progressLoadedTextID, setProgressLoadedTextID] = useState<string>('')

    useEffect(() => {
        if (!active || !textID) return

        let cancelled = false

        async function loadText() {
            try {
                const response = await fetch(`http://localhost:5500/api/text/${textID}`, {
                    method: 'GET',
                    credentials: 'include'
                })

                if (!response.ok) {
                    const message = await response.text()
                    throw new Error(message || `Could not load text (${response.status}).`)
                }

                const text = await response.json()

                if (!cancelled) {
                    setRequest({ textID, text, error: '' })
                }


            } catch (error) {
                if (!cancelled) {
                    setRequest({
                        textID,
                        text: null,
                        error: error instanceof Error ? error.message : 'Could not load text.'
                    })
                }
            }
        }

        loadText()

        return () => {
            cancelled = true
        }
    }, [active, textID])

    const currentRequest = request?.textID === textID ? request : null
    const words = useMemo(() => {
        const text = currentRequest?.text
        if (Array.isArray(text?.words) && text.words.length) {
            return text.words.filter((word: string) => typeof word === 'string' && word.length)
        }
        return typeof text?.rawContent === 'string'
            ? text.rawContent.trim().split(/\s+/).filter(Boolean)
            : []
    }, [currentRequest])

    useEffect(() => {
        if (!active || !textID) return
        let cancelled = false

        async function loadReaderState() {
            try {
                const [preferencesResponse, progressResponse] = await Promise.all([
                    fetch('http://localhost:5500/api/dashboard', { credentials: 'include' }),
                    fetch(`http://localhost:5500/api/progress/${textID}`, { credentials: 'include' })
                ])
                const [preferences, progress] = await Promise.all([
                    preferencesResponse.json(),
                    progressResponse.json()
                ])

                if (!cancelled) {
                    setPlaying(false)
                    setIndex(0)
                    if (preferencesResponse.ok && preferences.success) {
                        setWPM(Number(preferences.user.defaultWPM) || 300)
                        setOrpColor(preferences.user.orpColor || '#E5E3E3')
                    }
                    if (progressResponse.ok) {
                        const savedIndex = Number(progress.currentIndex)
                        setIndex(Number.isFinite(savedIndex) ? Math.max(0, savedIndex) : 0)
                    }
                    setProgressLoadedTextID(textID)
                }
            } catch (error) {
                console.error('Could not load reader state:', error)
                if (!cancelled) setProgressLoadedTextID(textID)
            }
        }

        loadReaderState()
        return () => {
            cancelled = true
        }
    }, [active, textID])

    useEffect(() => {
        if (!active || !textID || progressLoadedTextID !== textID) return
        const timeout = window.setTimeout(() => {
            fetch(`http://localhost:5500/api/progress/${textID}`, {
                method: 'PUT',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ currentIndex: index, wpmUsed: wpm })
            }).catch((error) => console.error('Could not save reading progress:', error))
        }, 250)
        return () => window.clearTimeout(timeout)
    }, [active, textID, index, wpm, progressLoadedTextID])

    useEffect(() => {
        if (!playing || words.length === 0) return undefined
        const timeout = window.setTimeout(() => {
            setIndex((currentIndex) => {
                if (currentIndex >= words.length - 1) {
                    setPlaying(false)
                    return currentIndex
                }
                return currentIndex + 1
            })
        }, 60000 / wpm)
        return () => window.clearTimeout(timeout)
    }, [playing, index, words.length, wpm])

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
            if (event.code === 'Space') {
                event.preventDefault()
                setPlaying((current) => words.length ? !current : false)
            } else if (event.key === 'ArrowLeft') {
                event.preventDefault()
                setIndex((current) => Math.max(0, current - 10))
            } else if (event.key === 'ArrowRight') {
                event.preventDefault()
                setIndex((current) => Math.min(words.length - 1, current + 10))
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [words.length])

    const skip = (amount: number) => {
        setIndex((current) => Math.max(0, Math.min(words.length - 1, current + amount)))
    }

    const togglePlaying = () => {
        if (!words.length) return
        if (index >= words.length - 1) setIndex(0)
        setPlaying((current) => !current)
    }

    return (
        <>
            <div className={`${active ? 'flex' : 'hidden'} min-h-[calc(100vh-136px)] p-4 flex-col gap-4 bg-[#090d16] sm:p-6`}>
                {active && !textID && <p>Select a text from your library to begin.</p>}
                {active && textID && !currentRequest && <p>Loading text...</p>}
                {active && currentRequest?.error && <p role="alert">{currentRequest.error}</p>}
                {active && currentRequest?.text && (
                    <>
                        <Top text={currentRequest.text} index={index} />
                        <RSVPview text={currentRequest.text} index={index} orpColor={orpColor} />
                        <ProgressBar index={index} total={words.length} />
                        <Player
                            wpm={wpm}
                            playing={playing}
                            onWPMChange={setWPM}
                            onSkip={skip}
                            onTogglePlaying={togglePlaying}
                        />
                        <EventKeys />
                    </>
                )}
            </div>
        </>
    )
}