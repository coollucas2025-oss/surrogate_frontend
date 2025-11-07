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
                    <p className="font-bold text-coral-red font-sat leading-[150%] text-sm md:text-base">A NEW WAY TO FIND A MATCH</p>
                    <h2 className="text-[#002D40] font-cab leading-[120%] font-extrabold text-4xl md:text-5xl">
                      Empowering Surrogacy Connections</h2>
                  </div>
                  <div className="space-y-6 md:space-y-8 text-center md:text-left">
                    <p className="text-base md:text-lg text-[#002D40] font-sat leading-[150%] font-normal">
                      FindSurrogate.com is an innovative platform that connects surrogates and
                      intended parents, making the surrogacy process easier, more transparent, and
                      educational.
                    </p>
                    <p className="text-base md:text-lg text-[#002D40] font-sat leading-[150%] font-normal">
                      We know that the surrogacy journey can be an emotional rollercoaster, full of
                      ups and downs. That’s why we’ve created a community to bring everyone
                      together, making the matching process simple and straightforward.
                    </p>
                    <p className="text-base md:text-lg text-[#002D40] font-sat leading-[150%] font-normal">
                      Unlike traditional matching services or agencies, we provide a platform that
                      connects surrogates and intended parents directly. Behind the scenes, we have
                      a large database of intended parents, surrogates, and agencies, which is
                      easily accessible through our intuitive search tool that helps our members
                      find compatible matches.
                    </p>
                  </div>
                </div>
              </div>
              <div>
                <Image
                  height={541}
                  width={616}
                  className="h-auto w-full rounded-xl drop-shadow-lg"
                  src="/images/about/couple-surrogacy-success.png"
                  alt="Happy couple with their baby after surrogacy match in Ontario"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-20 items-center">
              <div className="order-2 lg:order-1">
                <Image
                  height={541}
                  width={616}
                  className="h-auto w-full rounded-xl drop-shadow-lg"
                  src="/images/about/intended-mother-holding-baby.png"
                  alt="Intended mother lovingly holding her baby"
                />
              </div>
              <div className="space-y-6 md:space-y-8 order-1 lg:order-2">
                <div className="space-y-[10px]">
                  <div className="space-y-3 text-center lg:text-start">
                    <p className="font-bold text-coral-red font-sat leading-[150%] text-base">SURROGACY MADE SIMPLE</p>
                    <h2 className="text-[#002D40] font-cab leading-[120%] font-extrabold text-4xl md:text-5xl">
                      Our Mission</h2>
                  </div>
                  <div className="space-y-6 md:space-y-8 text-center md:text-left">
                    <p className="text-base md:text-lg text-[#002D40] font-sat leading-[150%] font-normal">
                      At FindSurrogate.com, our mission is to simplify the surrogacy process by
                      connecting intended parents and surrogates in a supportive and transparent
                      environment.
                    </p>
                    <p className="text-base md:text-lg text-[#002D40] font-sat leading-[150%] font-normal">
                      We want to create a community where people can easily find the right match,
                      empowering both surrogates and parents to navigate their journeys with
                      confidence and peace of mind. As advocates for assisted reproduction, we’re
                      committed to educating anyone interested in gestational and traditional
                      surrogacy in the USA and Canada.
                    </p>
                    <p className="text-base md:text-lg text-[#002D40] font-sat leading-[150%] font-normal">
                      By combining technology, personal experience, and educational resources, we
                      strive to make surrogacy more accessible and positive for everyone involved.
                      Above all, we are dedicated to supporting each individual on their journey to
                      building a family.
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
