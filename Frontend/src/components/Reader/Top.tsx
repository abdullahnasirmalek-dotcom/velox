type TopProps = {
    text: {
        title: string
        totalWords?: number
    }
    index: number
}

export default function Top({ text, index }: TopProps) {
    const totalWords = text.totalWords || 0
    const percentage = totalWords ? Math.round((index / totalWords) * 100) : 0

    return (
        <>
            <div className="bg-[#090d16] flex items-center justify-between font-jetbrains sm:space-y-4">
                <div className="flex items-center space-x-2">
                    <div className="rounded-full bg-sky-400 w-2 h-2 animate-pulse"></div>
                    <div className="text-[11px] text-white font-semibold">{text.title}</div>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center">
                        <span className="text-sky-400 text-[11px]">{index + 1}</span>
                        <span className="text-slate-400 text-[11px]">/{totalWords}</span>
                    </div>
                    <div className="text-slate-700">|</div>
                    <div className="text-purple-400 text-[11px] font-bold">{percentage}%</div>
                </div>
            </div>
        </>
    )
}