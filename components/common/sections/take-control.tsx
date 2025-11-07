import Image from "next/image";

export default function TakeControl({ title }) {
  return (
    <>
      <section className="pb-10 md:pb-14">
        <div className="container">
          <div className="bg-ui-gray-200 py-[36px] md:py-[46px] rounded-xl flex md:flex-row flex-col items-center gap-5 md:gap-8 px-3 md:px-[100px] lg:px-[156px]">
            <div>
              <Image
                height={112}
                width={112}
                src="/images/icons/icon-9.svg"
                alt="icon"
                className="md:h-28 h-[70px] md:w-28 w-[70px] object-cover"
              />
            </div>
            <h4 className="text-[#002D40] font-cab font-[500] text-[24px] md:text-[40px] text-center">{title}</h4>
          </div>
        </div>
      </section>
    </>
  );
}
