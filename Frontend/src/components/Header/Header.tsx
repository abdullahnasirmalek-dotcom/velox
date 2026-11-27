import Logo from "./Logo";
import Menu from "./Menu";
import Status from './Status'

type HeaderProps = {
  handleTabChange: (tab: string) => void
}

export default function Header({ handleTabChange }: HeaderProps) {
  return (
    <header className="header flex flex-row items-center justify-between bg-[#090d16] py-5 px-2 border-b border-[#1E293B] gap-3 sm:py-4 sm:px-6">
      <Logo />
      <Menu handleTabChange={handleTabChange} />
      <Status />
    </header>
  );
}