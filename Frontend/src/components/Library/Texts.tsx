import { useState, useEffect } from 'react'
import loadPreferences from '../../utils/loadPreferences'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsisVertical, faPen, faTrash } from '@fortawesome/free-solid-svg-icons';
import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

type SourceType = 'pasted_text' | 'pdf' | 'epub' | 'url_scrape';


interface ParsedDocument {
    title: string;
    rawContent: string;
    sourceType: SourceType;
}

export async function parseUploadedFile(file: File): Promise<ParsedDocument> {
    const extension = file.name.split('.').pop()?.toLowerCase();
    const cleanTitle = file.name.replace(/\.[^/.]+$/, ''); // Strip extension for default title

    switch (extension) {
        case 'txt':
        case 'md': {
            const text = await file.text();
            return {
                title: cleanTitle,
                rawContent: text.trim(),
                sourceType: 'pasted_text', // Maps directly to your enum
            };
        }

        case 'pdf': {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            let fullText = '';

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const content = await page.getTextContent();
                const pageText = content.items
                    .map((item: any) => item.str)
                    .join(' ');
                fullText += pageText + '\n\n';
            }

            return {
                title: cleanTitle,
                rawContent: fullText.trim(),
                sourceType: 'pdf',
            };
        }

        case 'epub': {
            const arrayBuffer = await file.arrayBuffer();
            const zip = await JSZip.loadAsync(arrayBuffer);
            let fullText = '';

            // Extract text from all XHTML/HTML chapter files inside the EPUB archive
            const htmlFiles = Object.keys(zip.files).filter(
                (name) => name.endsWith('.xhtml') || name.endsWith('.html')
            );

            // Sort to preserve rough chapter order (or parse container.xml -> content.opf spine for exact order)
            htmlFiles.sort();

            for (const fileName of htmlFiles) {
                const htmlString = await zip.files[fileName].async('string');
                const doc = new DOMParser().parseFromString(htmlString, 'text/html');
                const text = doc.body.textContent || '';
                if (text.trim()) {
                    fullText += text.trim() + '\n\n';
                }
            }

            return {
                title: cleanTitle,
                rawContent: fullText.trim(),
                sourceType: 'epub',
            };
        }

        default:
            throw new Error(`Unsupported file format: .${extension}`);
    }
}
type LibraryText = {
    _id: string;
    title: string;
    rawContent: string;
    totalWords: number;
    estimatedReadTime: number;
}

type LibraryProgress = {
    text?: { _id: string } | null;
    completionPercentage: number;
}

type LibraryData = {
    library: LibraryText[];
    progress: LibraryProgress[];
}

type TextsProps = {
    searchValue: string
    refreshKey: number
    handleTabChange: Function
    handleReaderTextID: Function
}



export default function Texts({ searchValue, refreshKey, handleTabChange, handleReaderTextID }: TextsProps) {
    const [data, setData] = useState<LibraryData | null>(null)
    const [error, setError] = useState('')
    const [openMenuId, setOpenMenuId] = useState<string | null>(null)
    const [editingText, setEditingText] = useState<LibraryText | null>(null)
    const [editTitle, setEditTitle] = useState<string>("")
    const [editContent, setEditContent] = useState<string>("")

    useEffect(() => {
        let cancelled = false

        async function fetchLibrary() {
            try {
                const result = await loadPreferences()
                if (!cancelled) {
                    setData(result)
                }
            } catch (error: unknown) {
                if (!cancelled) {
                    setError(
                        error instanceof Error && error.message
                            ? error.message
                            : 'Could not load library.'
                    )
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
        return <p role="status">Loading library...</p>
    }

    const texts = data.library || []
    const progresses = data.progress || []

    const filteredTexts = texts
        .filter(text => {
            const query = searchValue?.trim().toLowerCase() ?? ''
            return !query ||
                text.title?.toLowerCase().includes(query) ||
                text.rawContent?.toLowerCase().includes(query)
        })

    function openEditDialog(text: LibraryText) {
        setEditingText(text)
        setEditTitle(text.title)
        setEditContent(text.rawContent)
        setOpenMenuId(null)
    }

    async function editText() { 
        if (!editingText) return

        const trimmedTitle = editTitle.trim()

        try {
            if (!trimmedTitle) {
                throw new Error('Title cannot be empty.')
            }
            if (!editContent.trim()) {
                throw new Error('Content cannot be empty.')
            }

            const response = await fetch(`http://localhost:5500/api/text/${editingText._id}`, {
                method: 'PATCH',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: trimmedTitle,
                    rawContent: editContent,
                }),
            })

            const result: {
                success?: boolean
                error?: string
                message?: string
                text?: LibraryText
            } = await response.json().catch(() => ({}))

            if (!response.ok) {
                throw new Error(
                    result.error || result.message || `Failed to update text (${response.status}).`
                )
            }

            setData(current => {
                if (!current) return current

                return {
                    ...current,
                    library: current.library.map(text =>
                        text._id === editingText._id
                            ? result.text || {
                                ...text,
                                title: trimmedTitle,
                                rawContent: editContent,
                            }
                            : text
                    ),
                }
            })

            setEditingText(null)
            setEditTitle('')
            setEditContent('')
        } catch (error: unknown) {
            window.alert(error instanceof Error && error.message ? error.message : 'Could not update text.')
        }
    }

    function openReader(id: String) {
        handleTabChange('reader')
        handleReaderTextID(id)
    }

    async function showModal(textID: string) {
        document.querySelectorAll<HTMLElement>('.text-card').forEach(card => {
            const matches = card.dataset.id === String(textID)
            const deleteButton = card.querySelector('.delete-button')

            if (matches && deleteButton) {
                deleteButton.classList.remove('hidden');
            }
        })
    }

    async function deleteText(textID: string) {
        const response = await fetch(`http://localhost:5500/api/text/${textID}`, {
            method: "DELETE",
            credentials: "include",
        });

        if (response.ok) {
            setData(current => current ? {
                ...current,
                library: current.library.filter(text => text._id !== textID),
                progress: current.progress.filter(item => item.text?._id !== textID)
            } : current)
            closeModal(textID)
        } else {
            window.alert('Could not delete the text.')
        }
    }

    async function closeModal(textID: string) {
        document.querySelectorAll<HTMLElement>('.text-card').forEach(card => {
            const matches = card.dataset.id === String(textID)
            const deleteButton = card.querySelector('.delete-button')

            if (matches && deleteButton) {
                deleteButton.classList.add('hidden');
            }
        })
    }

    return (
        <>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredTexts.length > 0 ? (filteredTexts.map(text => {
                    const progress = progresses.find(
                        item => item.text?._id === text._id
                    )
                    const completionPercentage = progress?.completionPercentage ?? 0

                    return (
                        <div key={text._id} data-id={text._id} className="text-card group flex bg-[#0d1322] p-6 flex-col rounded-2xl gap-4 border border-[#1e293b] hover:border-[#0ea5e966] transition-all justify-between relative">
                            <div className="flex w-full justify-between items-center text-sm">
                                <div className="rounded-md bg-[#0d2236] border border-[#0ea5e933] py-1 px-2.5 text-[#38BDF8]">
                                    {text.totalWords} word{text.totalWords > 1 ? "s" : ""}
                                </div>
                                <div className="font-jetbrains">
                                    {`${Math.max(1, Math.ceil(text.estimatedReadTime))} min read`}
                                </div>
                                <div className="relative">
                                    <button
                                        type="button"
                                        aria-label={`More options for ${text.title}`}
                                        aria-haspopup="true"
                                        aria-expanded={openMenuId === text._id}
                                        title="More options"
                                        onClick={() => setOpenMenuId(current => current === text._id ? null : text._id)}
                                        onKeyDown={event => {
                                            if (event.key === 'Escape') {
                                                setOpenMenuId(null)
                                            }
                                        }}
                                        className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-700/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                                    >
                                        <FontAwesomeIcon icon={faEllipsisVertical} />
                                    </button>
                                    {openMenuId === text._id && (
                                        <div className="absolute right-0 top-full z-20 mt-2 w-40 overflow-hidden rounded-xl border border-slate-700/80 bg-[#0d1322] p-1.5 shadow-xl shadow-black/30 ring-1 ring-white/5">
                                            <button
                                                type="button"
                                                className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm text-slate-300 transition-colors hover:bg-slate-700/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                                                onClick={() => openEditDialog(text)}
                                            >
                                                <FontAwesomeIcon icon={faPen} aria-hidden="true" />
                                                <span>Edit</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setOpenMenuId(null)
                                                    showModal(text._id)
                                                }}
                                                className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm text-red-300 transition-colors hover:bg-red-500/10 hover:text-red-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                                            >
                                                <FontAwesomeIcon icon={faTrash} aria-hidden="true" />
                                                <span>Delete</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="text-xl font-bold text-white duration-300 group-hover:text-[#38bdf8]">
                                {text.title}
                            </div>
                            <div className="text-sm text-[#94A3B8] line-clamp-4">
                                {text.rawContent}
                            </div>
                            <hr className="h-px border-0 bg-slate-800" />
                            <div className="progress-info flex justify-between">
                                <p className="text-[#94A3B8] text-sm">Progress</p>
                                <div className="text-[#38BDF8] text-sm">{completionPercentage} %</div>
                            </div>
                            <div className="h-1\.5 w-full rounded-full bg-[#020617] border border-[#1e293b]">
                                <div style={{ width: `${completionPercentage}%` }} className="bg-[#38BDF8] h-1.5 rounded-full"></div>
                            </div>
                            <button className="rounded-xl flex items-center justify-center bg-[#1E293B] font-bold text-[#E2E8F0] text-sm py-2 hover:cursor-pointer hover:text-black hover:bg-[#38BDF8] transition-all duration-100" onClick={() => openReader(text._id)}>{completionPercentage > 0 ? "Resume Reading" : "Start Reading"}
                            </button>
                            <div id={`deleteModal-${text._id}`} className="delete-button hidden absolute inset-0 flex items-center justify-center rounded-2xl bg-[#070b14]/60 p-4 backdrop-blur-sm">
                                <div className="w-full max-w-70 rounded-xl border border-white/10 bg-[#0d1322] p-6 text-left shadow-[0_20px_25px_-5px_rgba(0,0,0,0.7)]">

                                    {/* Title & Subtext grouped tightly */}
                                    <div className="mb-6 space-y-1.5">
                                        <h3 className="text-base font-semibold leading-none text-white">
                                            Delete text?
                                        </h3>
                                        <p className="text-sm leading-relaxed text-[#94A3B8]">
                                            This action cannot be undone.
                                        </p>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex w-full gap-3">
                                        <button
                                            type="button"
                                            onClick={() => closeModal(text._id)}
                                            className="flex-1 cursor-pointer rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white active:scale-[0.98]"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => deleteText(text._id)}
                                            className="flex-1 cursor-pointer rounded-lg bg-red-500 px-3 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-red-600 active:scale-[0.98]"
                                        >
                                            Delete
                                        </button>
                                    </div>

                                </div>
                            </div>
                        </div>
                    )
                })) : "No texts found."}
            </div>
            {editingText && (
                <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="edit-text-title"
                        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#0d1322] p-6 shadow-2xl shadow-black/50"
                    >
                        <div className="mb-6 flex items-start justify-between gap-4">
                            <div>
                                <h2 id="edit-text-title" className="text-xl font-bold text-white">Edit text</h2>
                                <p className="mt-1 text-sm text-slate-400">Update the title or content of this text.</p>
                            </div>
                            <button
                                type="button"
                                aria-label="Close edit dialog"
                                onClick={() => setEditingText(null)}
                                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-700/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                            >
                                <span aria-hidden="true">&times;</span>
                            </button>
                        </div>

                        <div className="space-y-5">
                            <div className="space-y-2">
                                <label htmlFor="edit-text-title-input" className="text-xs font-mono uppercase tracking-wide text-slate-400">
                                    Title
                                </label>
                                <input
                                    id="edit-text-title-input"
                                    type="text"
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    maxLength={150}
                                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 outline-none transition-colors placeholder:text-slate-600 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                                />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="edit-text-content-input" className="text-xs font-mono uppercase tracking-wide text-slate-400">
                                    Content
                                </label>
                                <textarea
                                    id="edit-text-content-input"
                                    rows={12}
                                    value={editContent}
                                    onChange={(e) => setEditContent(e.target.value)}
                                    className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm leading-6 text-slate-100 outline-none transition-colors placeholder:text-slate-600 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                                />
                            </div>
                            <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setEditingText(null)}
                                    className="cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={() => void editText()}
                                    className="cursor-pointer rounded-xl bg-sky-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300"
                                >
                                    Save changes
                                </button>
                            </div>
                        </div>
                    </section>
                </div>
            )}
        </>
    )
}