import { useState } from "react";

type HeaderProps = {
  handleTabChange: (tab: string) => void
}

export default function Menu({ handleTabChange }: HeaderProps) {
    const [activeTab, setActiveTab] = useState('Library');
    const tabs = ["Library", "Reader", "Account"];

    const handleTabClick = (tab: string) => {
        setActiveTab(tab);
        handleTabChange(tab.toLowerCase());
    }

    return (
        <>
            <div className="flex bg-[#0f1628] items-center justify-center gap-1 p-1 rounded-lg border border-[#1E293B] text-sm">
                {tabs.map((tab) => {
                    const isActive = activeTab == tab;

                    return (
                        <button
                            key={tab}
                            onClick={() => handleTabClick(tab)}
                            className={`rounded-lg px-4 py-1 transition-colors cursor-pointer ${isActive
                                ? 'border border-slate-700/60 bg-[#1e2638] text-sky-400 shadow-sm'
                                : 'text-slate-400 hover:text-slate-200'
                                }`}
                        >
                            {tab}
                        </button>
                    )
                })}
            </div>
        </>
    );
}