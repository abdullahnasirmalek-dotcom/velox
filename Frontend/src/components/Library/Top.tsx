import { useRef, useState, type ChangeEvent } from 'react'
import { parseUploadedFile } from './Texts'

type TopProps = {
    onImportComplete: () => void
}

export default function Top({ onImportComplete }: TopProps) {
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [importError, setImportError] = useState('')

    function closeModal() {
        document.querySelector('#uploadModal')?.classList.add('hidden')
    }

    function openModal() {
        document.querySelector('#uploadModal')?.classList.remove('hidden')
    }

    function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
        setSelectedFile(event.currentTarget.files?.[0] ?? null)
        setImportError('')
    }

    function openFilePicker() {
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
            fileInputRef.current.click()
        }
    }

    const [activeTab, setActiveTab] = useState('paste');

    function switchModalTab(tabID: string) {
        setActiveTab(tabID);
        document.querySelectorAll('.modal-tab').forEach(tab => {
            tab.classList.remove('active', 'border-b-2', 'border-[#38BDF8]', 'bg-[#38bdf80d]', 'text-sky-400')
        })
        document.querySelector(`#modalTab-${tabID}`)?.classList.add('border-b-2', `border-[#38BDF8]`, 'bg-[#38bdf80d]', 'font-mono', 'text-sky-400')

        document.querySelectorAll('.modal-content').forEach((tab) => {
            tab.classList.add('hidden')
        })
        document.querySelector(`#modalContent-${tabID}`)?.classList.toggle('hidden')
    }


    async function submitNewText() {
        setImportError('')

        try {
            const parsedDocument = activeTab === 'paste'
                ? {
                    title: documentTitle.trim(),
                    rawContent: textContent.trim(),
                    sourceType: 'pasted_text'
                }
                : selectedFile
                    ? await parseUploadedFile(selectedFile)
                    : null

            if (activeTab === 'paste' && !parsedDocument?.title) {
                throw new Error('Enter a document title.')
            }
            if (!parsedDocument?.rawContent) {
                throw new Error(activeTab === 'paste'
                    ? 'Enter text content.'
                    : 'The selected file does not contain readable text.')
            }

            if (!parsedDocument) {
                throw new Error('Choose a file before importing.')
            }

            const response = await fetch('http://localhost:5500/api/text/', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(parsedDocument)
            })

            if (!response.ok) {
                throw new Error((await response.text()) || 'Could not import document.')
            }

            onImportComplete()
            closeModal()
        } catch (error) {
            setImportError(error instanceof Error ? error.message : 'Could not import document.')
        }
    }

    const [documentTitle, setDocumentTitle] = useState('')
    const [textContent, setTextContent] = useState('')

    return (
        <>
            <div className="flex flex-col md:flex-row md:justify-between gap-3">
                <div className="text gap-3">
                    <h1 className="text-white text-3xl font-bold">Your Reading Library</h1>
                    <p className="text-[#94A3B8] text-sm">Select a text to launch the RSVP speed engine or import new documents.</p>
                </div>
                <div className="bg-[#38BDF8] flex justify-center items-center py-2.5 px-5 rounded-xl font-bold text-sm md:h-10 text-black md:py- cursor-pointer" onClick={() => openModal()}>
                    + Import Text
                </div>
            </div>


            <div id="uploadModal" className="hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm items-center justify-center p-4 flex ">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full space-y-5 shadow-2xl">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                        <h3 className="font-bold text-white text-lg">Import Content</h3>
                        <button onClick={() => closeModal()} className="text-slate-400 cursor-pointer hover:text-white">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="x" aria-hidden="true" className="lucide lucide-x w-5 h-5"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>
                        </button>
                    </div>

                    <div className="flex border-b border-slate-800 font-mono text-xs">
                        <button onClick={() => switchModalTab('paste')} id="modalTab-paste" className="modal-tab flex-1 py-2.5 text-center font-medium transition-all flex items-center justify-center gap-2 cursor-pointer active border-b-2 border-[#38BDF8] bg-[#38bdf80d] text-sky-400">
                            <i data-lucide="clipboard-text" className="w-4 h-4"></i>
                            <span>Paste Text</span>
                        </button>
                        <button onClick={() => switchModalTab('upload')} id="modalTab-upload" className="modal-tab flex-1 py-2.5 text-center font-medium transition-all text-slate-400 flex items-center justify-center gap-2 cursor-pointer">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="upload-cloud" aria-hidden="true" className="lucide lucide-upload-cloud w-4 h-4"><path d="M12 13v8"></path><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"></path><path d="m8 17 4-4 4 4"></path></svg>
                            <span>Upload File</span>
                        </button>
                    </div>

                    <div id="modalContent-paste" className="space-y-4 modal-content">
                        <div className="space-y-1">
                            <label className="text-xs font-mono text-slate-400">DOCUMENT TITLE</label>
                            <input id="modalTitle" type="text" placeholder="e.g. Distributed Systems Architecture" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-sky-500" onChange={(e) => setDocumentTitle(e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-mono text-slate-400">TEXT CONTENT</label>
                            <textarea id="modalContent" rows={6} placeholder="Paste your text or article here..." className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-200 focus:outline-none focus:border-sky-500 font-sans" onChange={(e) => setTextContent(e.target.value)}></textarea>
                        </div>
                    </div>

                    <div id="modalContent-upload" className="space-y-4 hidden modal-content">
                        <button type="button" id="dropZone" onClick={openFilePicker} className="w-full border-2 border-dashed border-slate-800 hover:border-sky-500/50 bg-slate-950/60 rounded-xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all group text-left">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="file-up" aria-hidden="true" className="lucide lucide-file-up w-8 h-8 text-slate-500 group-hover:text-sky-400 transition-colors"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"></path><path d="M14 2v5a1 1 0 0 0 1 1h5"></path><path d="M12 12v6"></path><path d="m15 15-3-3-3 3"></path></svg>
                            <div className="text-center space-y-1">
                                <p className="text-sm font-medium text-slate-300">Click or Drag &amp; Drop File</p>
                                <p className="text-xs text-slate-500 font-mono">Supports .txt, .md, .pdf, .epub files</p>
                            </div>
                        </button>
                        <input
                            ref={fileInputRef}
                            id="fileInput"
                            type="file"
                            accept=".txt,.md,.pdf,.epub"
                            className="hidden"
                            onChange={handleFileSelect}
                        />
                        {selectedFile && (
                            <div id="fileInfo" className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono">
                                <span id="fileName" className="text-sky-400 truncate max-w-50">{selectedFile.name}</span>
                                <span id="fileSize" className="text-slate-500">
                                    {selectedFile.size < 1024 ? `${selectedFile.size} B` : `${Math.ceil(selectedFile.size / 1024)} KB`}
                                </span>
                            </div>
                        )}
                    </div>

                    {importError && <p role="alert" className="text-sm text-red-400">{importError}</p>}

                    <div className="flex justify-end gap-3 pt-2 border-t border-slate-800/80">
                        <button type="button" onClick={closeModal} className="px-4 py-2 rounded-xl text-sm text-slate-400 hover:text-white">Cancel</button>
                        <button type="button" className="bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold px-5 py-2 rounded-xl text-sm transition-all shadow-md shadow-sky-500/10 cursor-pointer" onClick={submitNewText}>Import &amp; Start</button>
                    </div>
                </div>
            </div>
        </>
    )
}