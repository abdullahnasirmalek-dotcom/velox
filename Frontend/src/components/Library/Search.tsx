import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons'; // fa-search

type SearchProps = {
    handleSearchChange: (value: string) => void | Promise<void>
}

export default function Search ({ handleSearchChange }: SearchProps) {
    return (
        <>
            <div className="search">
                <div className="py-[0.5] px-4 bg-[#0F172AE6] border-[#1E293B] border rounded-[15px] flex items-center ">
                    <FontAwesomeIcon icon={faMagnifyingGlass} className='mr-3' />
                    <input type="text" className=" w-full focus:outline-none placeholder-slate-500 pt-2.5 pr-4 pb-2.5 text-slate-200" placeholder="Search saved items by title or content..." onChange={(e) => handleSearchChange(e.target.value)} />
                </div>
            </div>
        </>
    )
}