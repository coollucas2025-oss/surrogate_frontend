import PageLink from "@/components/ui/page-link";
import Image from "next/image";

export default function Whoweare() {
  return (
    <>
      <section className="py-10 lg-14 xl:py-16">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-20 items-center">
            <div className="space-y-8">
              <div className="space-y-[10px]">
                <div className="space-y-3">
                  <p className="font-bold text-coral-red font-sat text-base leading-[150%]">WHO ARE WE?</p>
                  <h2 className="text-[#002D40] font-cab">Connecting Parents & Surrogates</h2>
                </div>
                <div className="space-y-6">
                  <p className="text-lg text-dark-teal font-sat font-normal">
                    FindSurrogate.com is an independent platform that brings surrogates, intended
                    parents, and reputable agencies together. Our goal is to simplify the matching
                    process, making it easy and stress-free for you.
                  </p>
                  <p className="text-lg text-dark-teal font-sat font-normal">
                    Your safety and that of your family are our top priority. This is why we have
                    implemented measures such as ID verification, secure messaging, and payments.
                  </p>
                  <p className="text-lg text-dark-teal font-sat font-normal">
                    Experience less stress and more peace of mind with transparent profiles, helpful
                    tools, and reliable support from our team.
                  </p>
                </div>
              </div>
              <div className="flex flex-col md:flex-row gap-[10px] font-sat">
                <PageLink href="/register">JOIN US</PageLink>
                <PageLink variant="danger-outline" href="/about">
                  MORE ABOUT US
                </PageLink>
              </div>
            </div>
            <div className="grid grid-cols-2 grid-rows-2 gap-[8px]">
              <Image
                height={296}
                width={610.91}
                className="h-auto w-full col-span-2 rounded-[8px]"
                src="/images/whoweare/Indenpendent-surrogacy-journey.png"
                alt="Happy family holding baby born through independent surrogacy in the U.S."
                priority
                fetchPriority="high"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                quality={75}
                placeholder="blur"
                blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
              />
              <Image
                height={296}
                width={303}
                className="h-auto w-full row-start-2 rounded-[8px]"
                src="/images/whoweare/surrogate-mother-ultrasound.png"
                alt="Surrogate and intended mother viewing ultrasound during shared pregnancy moment in Canada"
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 16vw"
                quality={75}
                priority
                placeholder="blur"
                blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
              />
              <Image
                height={296}
                width={303}
                className="h-auto w-full row-start-2 rounded-[8px]"
                src="/images/whoweare/lgbtq-surrogacy-parents.png"
                alt="LGBTQ+ family created through a successful surrogacy journey"
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 16vw"
                quality={75}
                priority
                placeholder="blur"
                blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
