import { connectingDreams1 } from "@/data/data";
import Image from "next/image";

export default function ConnectingDream() {
  return (
    <>
      <section className="md:py-[60px] py-10">
        <div className="container">
          <div className="space-y-6 md:space-y-8 py-0 md:py-8 lg:py-[46px]">
            <div className="space-y-3 text-center w-full md:w-10/12 mx-auto">
              <p className="text-sm font-bold text-coral-red font-sat leading-[150%] md:text-base">
                CONNECTING DREAMS
              </p>
              <h2 className="text-[#002D40] font-cab leading-[120%] font-extrabold text-4xl md:text-5xl">
                A Platform for Intended Parents, Surrogates, and Agencies
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-12">
              {/* connecting dream start */}
              {connectingDreams1?.map((item, i) => (
                <div key={i} className="space-y-4 md:space-y-6">
                  <Image
                    height={240}
                    width={405.33}
                    src={item.imgUrl}
                    alt={item.altText}
                    className="rounded-xl h-auto w-full object-cover drop-shadow-lg"
                  />
                  <div className="space-y-6">
                    <h3 className="text-dark-teal text-2xl md:text-3xl font-cab leading-[120%]">{item.title}</h3>
                    <p className="text-dark-teal font-sat text-sm md:text-base font-normal leading-[150%]">{item.description}</p>
                  </div>
                </div>
              ))}
              {/* connecting dream end */}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
