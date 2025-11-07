import PageLink from "@/components/ui/page-link";
import Image from "next/image";

export default function Hero() {
  return (
    <>
      <section className="pt-6 pb-6 md:pt-5 md:pb-12 mt-[60px] md:mt-[120px]">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20">
            <div className="space-y-6 md:space-y-8 lg:py-[40px] py-0 text-center md:text-start">
              <div className="space-y-3">
                <p className="text-sm md:text-base font-bold font-sat leading-[150%] text-coral-red uppercase">
                  EXPERIENCE ALL BENEFITS, NO RISKS
                </p>
                <h1 className="text-dark-teal font-cab md:text-[64px] leading-[120%] font-semibold">
                  Reach more Intended Parents & Surrogates
                </h1>
              </div>
              <div className="md:max-w-[277px] w-full">
                <PageLink href="/register">JOIN FOR FREE</PageLink>
              </div>
            </div>
            <div>
              <Image
                height={541}
                width={616}
                src="/images/hero/surrogate-belly.webp"
                className="rounded-xl w-full object-cover md:min-h-[577px] h-auto drop-shadow-lg"
                alt="Intended mother touching a surrogate's belly"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
