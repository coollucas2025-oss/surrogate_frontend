import PageLink from "@/components/ui/page-link";
import Image from "next/image";

export default function AboutArea() {
  return (
    <>
      <section className="relative md:py-[150px] py-[100px] lg:py-[200px]">
        <div className="absolute inset-0 bg-[#002D40CC]"></div>
        <Image
          src="/images/parent/baby-surrogacy.webp"
          alt="Intended parents with baby born through surrogacy"
          width={800}
          height={600}
          className="image-fill-cover object-top -z-10"
        />
        <div className="container relative z-10">
          <div className="space-y-6 md:space-y-8 text-center">
            <div className="space-y-[10px]">
              <h2 className="text-white text-4xl md:text-5xl font-cab leading-[130%] ">
                Ready to Start Your Journey?</h2>
              <p className="text-white text-base md:text-xl font-medium leading-[150%] font-sat">
                Don&apos;t wait and sign up now!
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-[10px] justify-center">
              <PageLink className="w-full sm:w-auto" variant="danger" href="/register">
                START YOUR JOURNEY NOW
              </PageLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
