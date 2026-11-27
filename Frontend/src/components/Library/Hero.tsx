import Top from './Top.jsx'
import Stats from './Stats.jsx'
import Search from './Search.jsx'
import Texts from './Texts.tsx'
import { useState } from 'react'

type HeroProps = {
    active: boolean,
    handleTabChange: (tab: string) => void
    handleReaderTextID: (ID: string) => void
}

export default function Hero({ active, handleTabChange, handleReaderTextID }: HeroProps) {

    const [searchValue, setSearchValue] = useState<string>('')
    const [refreshKey, setRefreshKey] = useState(0)

    async function handleSearchChange (value: string) {
        setSearchValue(value)
    }

    function handleImportComplete() {
        setRefreshKey(key => key + 1)
    }

    return (
        <>
            <section className={` ${active ? 'flex' : 'hidden'} bg-[#090d16] p-10 text-[#64748b] flex-col gap-7 border-b border-[#1E293B]`}>
                <Top onImportComplete={handleImportComplete} />
                <Stats refreshKey={refreshKey} />
                <Search handleSearchChange={handleSearchChange} />
                <Texts searchValue={searchValue} refreshKey={refreshKey} handleTabChange={handleTabChange} handleReaderTextID={handleReaderTextID} />
            </section>
        </>
    )
}