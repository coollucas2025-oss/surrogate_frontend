import PageLink from "@/components/ui/page-link";
import Image from "next/image";

export default function ParentArea() {
  return (
    <>
      <section className="relative md:py-[150px] py-[100px] lg:py-[170px]">
        <div className="absolute inset-0 bg-[#002D40CC]"></div>
        <Image
          src="/images/parent/surrogate-helping-family.webp"
          alt="independent surrogate dreaming about helping a family"
          width={800}
          height={600}
          quality={75}
          className="image-fill-cover object-center -z-10"
          loading="lazy"
        />
        <div className="container relative z-10">
          <div className="space-y-8 text-center">
            <div className="space-y-[10px]">
              <h2 className="text-white text-3xl md:text-5xl font-cab leading-[120%] font-extrabold">
                Ready to Start Your Journey?</h2>
              <p className="text-white text-lg md:text-xl font-medium leading-[150%] font-sat">
                Don&apos;t wait and sign up now!
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-[10px] justify-center">
              <PageLink className="w-full sm:w-auto" variant="danger" href="/register">
                BECOME A SURROGATE
              </PageLink>
              <PageLink className="w-full sm:w-auto" href="/register">
                BECOME A PARENT
              </PageLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
