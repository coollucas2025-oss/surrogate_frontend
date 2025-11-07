import { onlineVisibility1 } from "@/data/data";
import Image from "next/image";

export default function OnlineVisibility() {
  return (
    <>
      <section className="py-10 md:py-[60px]">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-14 lg:gap-20 items-center">
            <div className="space-y-8">
              <div className="space-y-[10px]">
                <div className="space-y-3">
                  <p className="text-coral-red font-sat leading-[150%] text-base font-bold">ENHANCE YOUR ONLINE VISIBILITY</p>
                  <h2 className="text-dark-teal text-4xl md:text-5xl font-cab font-extrabold leading-[130%]">
                    Reach Intended Parents from Across the Globe
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
                  {onlineVisibility1?.map((item, i) => (
                    <div key={i} className="space-y-[12px] py-2 md:py-6">
                      <div className="h-14 w-14 bg-coral-red rounded-xl grid place-items-center">
                        <h3 className="text-white text-3xl font-cab font-bold">0{++i}</h3>
                      </div>
                      <h4 className="text-dark-teal text-lg font-sat font-bold leading-[150%]">{item.title}</h4>
                      <p className="text-dark-teal font-sat font-normal leading-[150%]">{item.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 grid-rows-2 gap-[12px]">
              <Image
                height={380}
                width={303}
                className="h-auto w-full rounded-xl drop-shadow-lg"
                src="/images/agencies/researching-for-agency.webp"
                alt="Parents and their baby researching top surrogacy agencies online"
              />
              <Image
                height={380}
                width={303}
                className="h-auto w-full rounded-xl drop-shadow-lg"
                src="/images/agencies/couple-surrogacy.webp"

                alt="Couple holding their baby born through surrogacy"
              />
              <Image
                height={380}
                width={610.91}
                className="h-auto w-full col-span-2 rounded-xl drop-shadow-lg"
                src="/images/agencies/happy-surrogate-agency.png"
                alt="Happy surrogate after matching with a surrogacy agency"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
