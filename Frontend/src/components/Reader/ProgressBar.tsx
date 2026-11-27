type ProgressBarProps = {
    index: number,
    total: number
}


export default function ProgressBar ({ index, total }: ProgressBarProps) {
    const percentage = total ? Math.min(100, Math.round((index / total) * 100)) : 0
    return (<>
        <div
            className="h-2 overflow-hidden rounded-full border border-[#1e293b] bg-slate-950"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percentage}
        >
            <div
                className="h-full rounded-full bg-linear-to-r from-sky-500 to-cyan-300 transition-[width] duration-200"
                style={{ width: `${percentage}%` }}
            />
        </div>
    </>)
}