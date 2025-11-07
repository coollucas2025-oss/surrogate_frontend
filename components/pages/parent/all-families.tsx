import Image from "next/image";

export default function AllFamilies() {
  return (
    <>
      <section className="py-10 md:py-[60px]">
        <div className="container">
          <div className="space-y-10 md:space-y-20 lg:space-y-[120px]">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-20 items-center">
              <div className="space-y-8">
                <div className="space-y-[10px]">
                  <div className="space-y-3 text-center lg:text-start">
                    <p className="font-bold text-coral-red font-sat leading-[150%] text-base">SURROGACY FOR ALL FAMILIES</p>
                    <h2 className="text-[#002D40] font-cab leading-[120%] font-extrabold text4xl md:text-5xl">
                      LGBTQ+ Surrogacy</h2>
                  </div>
                  <div className="space-y-6 md:space-y-8 text-center md:text-left">
                    <p className="text-base md:text-lg text-[#002D40] font-sat leading-[150%] font-normal">
                      We’re here to support all families, no matter who you love!
                    </p>
                    <p className="text-base md:text-lg text-[#002D40] font-sat leading-[150%] font-normal">
                      Surrogacy is a great option for building your family, whether you&apos;re a
                      single parent or part of a same-sex couple. We help connect you directly with
                      surrogates who share your values and are excited to support you in your
                      journey to parenthood.
                    </p>
                    <p className="text-base md:text-lg text-[#002D40] font-sat leading-[150%] font-normal">
                      You’ll be treated with respect every step of the way and have access to the
                      same choices as any other intended parent. With full transparency, no hidden
                      fees, and a supportive community, we’re here to make your surrogacy experience
                      as smooth and stress-free as possible.
                    </p>
                  </div>
                </div>
              </div>
              <div>
                <Image
                  height={541}
                  width={616}
                  className="h-auto w-full rounded-xl drop-shadow-lg "
                  src="/images/parent/gay-surrogacy-journey.png"
                  alt="Same-sex couple holding their newborn baby after a successful surrogacy journey"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-20 items-center">
              <div className="order-2 lg:order-1">
                <Image
                  height={541}
                  width={616}
                  className="h-auto w-full rounded-xl drop-shadow-lg "
                  src="/images/parent/intended-parents-surrogate-ultrasound.png"
                  alt="Intended parents viewing ultrasound photo during surrogate pregnancy in Canada"
                />
              </div>
              <div className="space-y-8 order-1 lg:order-2">
                <div className="space-y-[10px] text-center lg:text-start">
                  <div className="space-y-3 text-center lg:text-start">
                    <p className="font-bold text-coral-red font-sat leading-[150%] text-base">GLOBAL COMMUNITY</p>
                    <h2 className="text-[#002D40] font-cab leading-[120%] font-extrabold text-4xl md:text-5xl">
                      International Surrogacy</h2>
                  </div>
                  <div className="space-y-6 md:space-y-8">
                    <p className="text-base md:text-lg text-[#002D40] font-sat leading-[150%] font-normal">
                      We are an international-friendly surrogacy platform that welcomes intended
                      parents from all corners of the globe. Families from other countries often
                      choose surrogacy in the US and Canada as their preferred option.
                    </p>
                    <p className="text-base md:text-lg text-[#002D40] font-sat leading-[150%] font-normal">
                      The process for foreign intended parents is no different than it is for any
                      other intended parent. You will complete the very same steps and have the same
                      rights and choices throughout the entire process. However, as surrogacy laws
                      vary by state, contacting a surrogacy attorney is important to understand
                      local regulations.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
