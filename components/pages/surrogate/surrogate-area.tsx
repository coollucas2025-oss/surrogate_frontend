import PageLink from "@/components/ui/page-link";
import Image from "next/image";

export default function SurrogateArea() {
  return (
    <>
      <section className="relative md:py-[150px] py-[100px] lg:py-[200px]">
        <div className="absolute inset-0 bg-[#002D40CC]"></div>

        <Image
          src="/images/parent/surrogate-pregnancy.webp"
          alt="Surrogate pregnancy confirmation with ultrasound"
          width={800}
          height={600}
          className="image-fill-cover object-center -z-10"
        />
        <div className="container relative z-10">
          <div className="space-y-8 text-center">
            <div className="space-y-[10px]">
              <h2 className="text-white text-4xl md:text-5xl font-cab font-extrabold leading-[120%]">
                Are You Ready to Become a Surrogate?
              </h2>
              <p className="text-white text-base md:text-xl font-medium leading-[150%] font-sat">
                Join today and help make a family&apos;s dream come true.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-[10px] justify-center">
              <PageLink className="w-full sm:w-auto" variant="danger" href="/register">
                FIND YOUR MATCH
              </PageLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
