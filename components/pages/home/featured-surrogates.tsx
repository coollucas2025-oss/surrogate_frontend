"use client";

import ProfileCard from "@/components/common/cards/ProfileCard";
import PageLink from "@/components/ui/page-link";
import { useFeaturedSurrogates } from "@/api/surrogates";

export default function FeaturedSurrogates() {
  const { data, isLoading } = useFeaturedSurrogates();

  if (isLoading) return <></>;

  return (
    <section id="surrogate" className="py-10 md:py-[70px]">
      <div className="container">
        <div className="space-y-[10px]">
          <div className="flex md:flex-row flex-col items-center justify-between">
            <div className="space-y-3 text-center lg:text-start py-4 md:py-0">
              <p className="text-sm md:text-base font-bold text-coral-red uppercase font-sat leading-[150%]">
                A NEW WAY TO FIND A SURROGATE
              </p>
              <h2 className="text-[#002D40] text-4xl md:text-5xl font-cab font-extrabold leading-[120%]">
                Surrogates</h2>
            </div>
            <PageLink className="w-full sm:w-auto" variant="danger" href="/surrogates">
              VIEW ALL
            </PageLink>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8 pt-6 md:pt-7">
            {data?.map((item) => (
              <ProfileCard key={item.id} profile={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
