import CardTheme2 from "@/components/common/cards/card-theme-2";
import PageLink from "@/components/ui/page-link";
import { cn } from "@/lib/utils";
import React from "react";

export default function Howitwork({ data, minHeadline, headline, label, href }) {
  return (
    <>
      <section className="py-10 md:py-[60px] bg-dark-teal">
        <div className="container">
          <div className="space-y-8 py-0 md:py-[46px]">
            <div className="space-y-3 text-center lg:text-start py-0 md:py-0">
              <p className="text-sm md:text-base text-coral-red uppercase font-sat leading-[150%] font-bold">
                {minHeadline}
              </p>
              <h2 className="text-white text-4xl md:text-5xl font-cab leading-[120%] font-extrabold">
                {headline}</h2>
              <div className="md:max-w-[277px] w-full">
                <PageLink href={href}>{label}</PageLink>
              </div>
            </div>
            <div
              className={cn(
                "grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-10",
                data?.length === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3"
              )}
            >
              {/* how it work start   */}
              {data?.map((item, i) => (
                <CardTheme2 key={i} data={item} i={i} />
              ))}
              {/* how it work end   */}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
