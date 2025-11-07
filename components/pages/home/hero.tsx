"use client";
import PageLink from "@/components/ui/page-link";
import Image from "next/image";
import { ReactTyped } from "react-typed";

export default function Hero() {
  return (
    <>
      <section className="relative min-h-[70vh] md:min-h-screen flex items-center justify-center">
        {/* Background Image */}
        <Image
          src="/images/social-banner.jpg"
          alt="Intended parents celebrating outdoors with their children after finding a private surrogate"
          width={1920}
          height={1080}
          className="image-fill-cover z-0"
          priority
          fetchPriority="high"
          sizes="100vw"
          quality={75}
          placeholder="blur"
          blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLdNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
        />


        <div className="absolute inset-0 z-10 bg-[linear-gradient(0deg,rgba(0,85,34,0)_22.27%,#002D40_85.77%)]"></div>

        <div className="container relative z-20 mt-0 md:mt-[-40px]">
          <div className="text-center space-y-8 py-6 md:py-[46px]">
            <div className="space-y-[10px]">
              <h1 className="text-white h-[68px] md:h-[77.41px] text-[32px] md:text-[64px] leading-[120%] font-[800] drop-shadow-lg font-cab">
                <ReactTyped
                  strings={[
                    "Find Your Surrogate",
                    "Find Your Intended Parents",
                    "Find Your Surrogacy Agency",
                  ]}
                  typeSpeed={50}
                  backSpeed={50}
                  loop
                />
              </h1>
              <p className="md:text-lg font-sat font-bold text-white leading-[150%] drop-shadow-lg">
                Improving the matching experience for Surrogates and Intended Parents
              </p>
            </div>
            <div className="flex md:justify-center md:flex-row flex-col gap-[10px]">
              <PageLink href="/register">JOIN US</PageLink>
              <PageLink variant="danger" href="#surrogate">
                EXPLORE MEMBERS
              </PageLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}