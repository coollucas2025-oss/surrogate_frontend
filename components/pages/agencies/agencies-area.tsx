import PageLink from "@/components/ui/page-link";
import Image from "next/image";

export default function AgenciesArea() {
  return (
    <>
      <section className="relative md:py-[150px] py-[100px] lg:py-[200px]">
        <div className="absolute inset-0 bg-[#002D40CC]"></div>
        <Image
          src="/images/parent/surrogate-baby.webp"
          alt="Intended parents' newborn baby born via surrogacy"
          width={800}
          height={600}
          className="image-fill-cover object-center -z-10"
        />
        <div className="container relative z-10">
          <div className="space-y-8 text-center">
            <div className="space-y-[12px]">
              <h2 className="text-white text-4xl md:text-5xl font-cab leading-[120%] font-extrabold">
                Ready to Connect with More Intended Parents and Surrogates?
              </h2>
              <p className="text-white text-base md:text-xl font-medium leading-[150%] font-sat ">
                Join us today to access the opportunities FindSurrogate.com has to offer your
                agency.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-[10px] justify-center">
              <PageLink className="w-full sm:w-auto" variant="danger" href="/register">
                LET&apos;S COLLABORATE
              </PageLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
