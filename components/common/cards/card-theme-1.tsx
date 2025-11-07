import Image from "next/image";

export default function CardTheme1({ data }) {
  return (
    <>
      <div className="text-center space-y-[12px] p-2 md:p-6">
        <div className="h-14 w-14 rounded-xl bg-coral-red grid place-items-center mx-auto">
          <Image
            height={32}
            width={32}
            src={data.iconUrl}
            alt="icon"
            priority
            className="max-w-[32px] w-full" />
        </div>
        <h3 className="text-xl font-bold text-[#002D40] font-sat leading-[150%] pt-1">{data.title}</h3>
        <p className="text-[#002D40] font-sat text-base font-normal pt-1">{data.description}</p>
      </div>
    </>
  );
}
