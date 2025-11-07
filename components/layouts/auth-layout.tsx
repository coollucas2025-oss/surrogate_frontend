"use client";

import Image from "next/image";
import Link from "next/link";
import Slider from "@/components/pages/(auth)/register/slider";
import { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <>
      <section className="h-screen relative grid grid-cols-1 lg:grid-cols-2">
        {/* Left Side */}
        <div className="xl:px-28 lg:px-16 md:px-10 px-4 overflow-y-auto scrollbar-transparent flex items-center justify-center max-w-[800px] w-full mx-auto relative">

          {/* Logo — top center, responsive, doesn’t break layout */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 flex justify-center">
            <Link href="/">
              <Image
                height={51}
                width={183}
                src="/images/findsurrogate-logo.webp"
                alt="Find Surrogate Logo"
                className="w-36 md:w-44 lg:w-48 h-auto"
              />
            </Link>
          </div>

          {/* Auth Form Content */}
          <div className="text-center space-y-4 xl:space-y-6 w-full h-full flex flex-col justify-center">
            <div className="max-w-full md:max-w-[492px] md:mx-auto flex-grow flex flex-col justify-center mt-24">
              {children}
            </div>
          </div>
        </div>

        {/* Right Side (Slider) */}
        <div className="w-full h-full hidden lg:block">
          <Slider />
        </div>
      </section>
    </>
  );
}
