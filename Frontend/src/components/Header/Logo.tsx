import VeloxLogo from "../../assets/velox-logo.svg";

export default function Logo() {
    return (
        <div className="logo flex flex-row items-center gap-1 bg-[#090d16] border-[#1E293B]">
            <img src={VeloxLogo} alt="Velox Logo" className="w-14 h-10 cursor-pointer" />
            <a href="/" className="text-2xl font-bold tracking-tight bg-linear-to-r from-white via-sky-200 to-sky-400 bg-clip-text text-transparent">
                velox
            </a>
        </div>
    );
}