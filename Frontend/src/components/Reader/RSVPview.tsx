function getOrpIndex(word: string) {
    if (!word) return 0;
    if (word.length <= 1) return 0;
    if (word.length <= 5) return 1;
    if (word.length <= 9) return 2;
    if (word.length <= 13) return 3;
    return 4;
}

type RESVPProps = {
    text: {
        title: string
        totalWords?: number
        words?: string[],
        rawContent?: string
    },
    index: number,
    orpColor: string
}

export default function RSVPview({ text, index = 0, orpColor = '#E5E3E3' }: RESVPProps) {
    const words = Array.isArray(text?.words) && text.words.length
        ? text.words.filter((word: string) => typeof word === 'string' && word.length)
        : typeof text?.rawContent === 'string'
            ? text.rawContent.trim().split(/\s+/).filter(Boolean)
            : [];

    const word = words[index] || '';
    const orpIndex = getOrpIndex(word);
    const preOrp = word.slice(0, orpIndex);
    const focal = word[orpIndex] || '';
    const postOrp = word.slice(orpIndex + 1);

    return (
        <div
            className="relative mx-auto flex h-50 w-full items-center justify-center overflow-hidden rounded-2xl border border-[#1e293b] bg-[#020617e6] font-jetbrains"
            aria-live="polite"
            aria-label={word ? `Word ${index + 1}: ${word}` : 'No text available'}
        >
            <div
                className="absolute left-1/2 top-0 h-[15%] w-0.5"
                style={{
                    background: `linear-gradient(to bottom, ${orpColor}, transparent)`,
                    boxShadow: `0 0 12px ${orpColor}99`
                }}
            />

            <div className="grid w-full grid-cols-[1fr_auto_1fr] items-baseline text-5xl">
                <span className="pre-orp pr-0.5 text-right text-slate-400">{preOrp}</span>
                <span
                    className="focal-point min-w-0 text-center"
                    style={{ color: orpColor }}
                >
                    {focal}
                </span>
                <span className="post-orp pl-0.5 text-left text-slate-200">{postOrp}</span>
            </div>

            <div
                className="absolute bottom-0 left-1/2 h-[15%] w-0.5 -translate-x-1/2"
                style={{
                    background: `linear-gradient(to top, ${orpColor}, transparent)`,
                    boxShadow: `0 0 12px ${orpColor}99`
                }}
            />
        </div>
    );
}
