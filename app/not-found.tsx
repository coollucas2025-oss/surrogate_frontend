"use client";

import PageLink from "@/components/ui/page-link";
import Image from "next/image";
import { useAuth } from "@/app/authProvider";

export default function NotFound() {
  const { user } = useAuth();

  return (
    <>
      <section className="pt-6 pb-6 md:pt-5 md:pb-20 mt-[60px] md:mt-[120px]">
        <div className="container">
          <div className="space-y-[86px]">
            <div className="flex justify-center">
              <Image height={198.56} width={299.03} src="/images/404.png" alt="404 page" priority />
            </div>
            <div className="space-y-8">
              <div className="space-y-[10px] text-center">
                <h2 className="text-dark-teal font-cab md:text-5xl leading-[120%] font-semibold">
                  Oops! We&apos;ve lost this page
                </h2>
                <p className="md:text-lg text-base font-sat font-normal  text-dark-teal leading-[150%]">
                  Sorry, this page you are looking for doesn&apos;t exist or has been moved.</p>
              </div>
              <div className="flex flex-wrap gap-6 justify-center">
                <PageLink href={user ? "/dashboard" : "/"} variant="danger" className="min-w-[200px] md:min-w-[250px] px-8 font-sat font-medium">
                  GO BACK TO HOME
                </PageLink>
                <PageLink href="/contact" variant="danger-outline" className="min-w-[200px] md:min-w-[250px] px-8 font-sat font-medium">
                  REPORT A PROBLEM
                </PageLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
