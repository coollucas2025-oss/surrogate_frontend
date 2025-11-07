import PageLink from "@/components/ui/page-link";
import { joinus1 } from "@/data/data";
import Image from "next/image";

export default function JoinUs() {
  return (
    <>
      <section className="py-10 md:py-[60px]">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 lg:gap-12">
            {joinus1?.map((item, i) => (
              <div
                key={i}
                className="bg-dark-teal py-6 px-3 md:py-16 md:px-10 rounded-xl flex flex-col h-full"
              >
                <div className="text-center space-y-4 flex-grow">
                  <div className="h-14 w-14 bg-deep-blue rounded-xl grid place-items-center mx-auto">
                    <Image height={36} width={36} src={item.iconUrl} alt="icon" />
                  </div>
                  <h6 className="text-white font-cab text-2xl font-bold leading-[140%]">{item.title}</h6>
                  <p className="text-white opacity-75 font-sat text-base font-normal leading-[150%]">{item.description}</p>
                </div>
                <div className="pt-4 mx-auto mt-auto max-w-[112px] w-full">
                  <PageLink
                    href={item.url}
                    variant="danger"
                    className="w-full"
                  >
                    JOIN US
                  </PageLink>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
