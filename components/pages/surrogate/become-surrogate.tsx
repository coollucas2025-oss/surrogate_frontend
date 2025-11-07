import { becomeSurrogate1 } from "@/data/data";
import Image from "next/image";

export default function BecomeSurrogate() {
  return (
    <>
      <section className="md:py-[60px] py-10">
        <div className="container">
          <div className="py-[36px] md:py-[46px] bg-[#EAECF0] rounded-xl space-y-10 md:space-y-14 lg:space-y-[84px] px-4 md:px-0">
            <div className="space-y-3 text-center py-0 md:py-0">
              <p className="text-sm md:text-base font-bold text-coral-red uppercase font-sat leading-[150%]">
                BASIC SURROGATE QUALIFICATIONS
              </p>
              <h2 className="text-dark-teal text-4xl md:text-5xl font-cab">
                What Is Required to Become a Surrogate?</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-6">
              {becomeSurrogate1?.map((item, i) => (
                <div key={i} className="text-center space-y-[8px] md:space-y-[10px] py-1 md:py-3">
                  <div className="h-14 w-14 rounded-xl bg-coral-red grid place-items-center mx-auto">
                    <Image height={32} width={32} src={item.iconUrl} alt="icon" />
                  </div>
                  <p className="text-lg md:text-xl font-medium text-dark-teal font-sat leading-[150%]">{item.title}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
