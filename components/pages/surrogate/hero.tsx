import PageLink from "@/components/ui/page-link";
import Image from "next/image";

export default function Hero() {
  return (
    <>
      <section className="pt-6 pb-6 md:pt-5 md:pb-12 mt-[60px] md:mt-[120px]">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20">
            <div className="space-y-6 md:space-y-8 lg:py-[60px] py-0 text-center md:text-start max-w-[616px] w-full">
              <div className="space-y-3">
                <p className="text-sm md:text-base font-bold font-sat leading-[150%] text-coral-red uppercase">
                  HOW TO BECOME A SURROGATE
                </p>
                <h1 className="text-dark-teal font-cab md:text-[64px] leading-[120%] font-semibold">Help Make a Family&apos;s Dream Come True</h1>
              </div>  <div className="md:max-w-[277px] w-full">
                <PageLink href="/register">JOIN FOR FREE</PageLink>
              </div>
            </div>
            <div>
              <Image
                height={541}
                width={616}
                src="/images/hero/surrogate-mother.png"
                className="rounded-xl"
                alt="Woman touching her belly after becoming a surrogate mother"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
