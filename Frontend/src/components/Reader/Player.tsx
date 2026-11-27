import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faRotateRight } from '@fortawesome/free-solid-svg-icons';
import { faRotateLeft } from '@fortawesome/free-solid-svg-icons';
import { faPause, faPlay } from '@fortawesome/free-solid-svg-icons';

type PlayerProps = {
    wpm: number
    playing: boolean
    onWPMChange: (wpm: number) => void
    onSkip: (amount: number) => void
    onTogglePlaying: () => void
}

export default function Player({ wpm, playing, onWPMChange, onSkip, onTogglePlaying }: PlayerProps) {
    return (<>
        <div className="bg-slate-900/80 rounded-2xl border border-[#1e293b] text-xs p-3.5 gap-3 flex flex-col">

            <div className="flex justify-center items-center font-jetbrains">
                <button type="button" onClick={() => onSkip(-18)} className="flex-1 reverse bg-[#1e293b] text-slate-200 rounded-xl py-2 flex items-center justify-center hover:bg-slate-700 transition-all cursor-pointer gap-1">
                    <span><FontAwesomeIcon icon={faRotateLeft} /></span><span>-18</span>
                </button>
                <button type="button" onClick={onTogglePlaying} className="flex-[1.5] play bg-sky-400 text-[#020617] py-2.5 items-center justify-center rounded-xl mx-2 w-full shadow-lg shadow-sky-400/40 font-bold hover:bg-sky-300 transition-all cursor-pointer font-inter gap-1 flex">
                    <FontAwesomeIcon icon={playing ? faPause : faPlay} /> {playing ? 'Pause' : 'Play'}
                </button>
                <button type="button" onClick={() => onSkip(18)} className="flex-1 reverse bg-[#1e293b] text-slate-200 rounded-xl py-2 flex items-center justify-center hover:bg-slate-700 transition-all cursor-pointer gap-1">
                    <span>+18</span><span><FontAwesomeIcon icon={faRotateRight} /></span>
                </button>
            </div>

            <div className="border-t border-[#1e293b] pt-2 flex flex-wrap justify-between items-center gap-2">
                <div className=" font-jetbrains text-slate-400 row flex text-[10px] gap-1">
                    {[250, 450, 600].map((speed) => (
                        <button type="button" key={speed} onClick={() => onWPMChange(speed)} className={`px-2 py-1 rounded text-[10px] font-mono cursor-pointer ${wpm === speed ? 'bg-sky-400 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>{speed}</button>
                    ))}
                </div>
                <div className="flex gap-3 items-center">
                    <div className="slider text-slate-400 text-[11px] font-jetbrains">
                    WPM: <span className="text-sky-400">{wpm}</span>
                </div>
                <input
                    type="range"
                    min="100"
                    max="1000"
                    value={wpm}
                    onChange={(event) => onWPMChange(Number(event.target.value))}
                    className="w-28 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#00bfff]"
                />
                </div>
            </div>

        </div>

    </>)

}