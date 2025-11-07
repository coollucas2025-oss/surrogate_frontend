import { LuInfo } from "react-icons/lu";

export default function Aleart1({ msg }) {
  return (
    <>
      <div className="flex items-center font-sat font-medium gap-2 bg-[#EAECF0] px-4 py-3 rounded-lg text-ui-gray-400">
        <LuInfo size={22} />
        <p className="text-base md:text-lg font-sat text-[#475467]">{msg}</p>
      </div>
    </>
  );
}
