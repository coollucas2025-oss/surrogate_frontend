"use client";

import PageLink from "@/components/ui/page-link";
import { useAuth } from "@/app/authProvider";
import Image from "next/image";

export default function QuickLinks() {
  const { user } = useAuth();

  const endpointKeys = {
    SURROGATE: "surrogates",
    PARENT: "parents",
    AGENCY: "agencies",
  };

  return (
    <>
      <div className="py-4 px-4 md:py-1 md:px-8">
        <div className="space-y-3">
          <div className="space-y-2">
            <h6 className="text-xl text-[#002D40] font-sat font-bold leading-[150%]">Quick Links</h6>
            <p className="text-lg font-sat font-normal text-[#002D40]">Shortcuts to important sections</p>
          </div>
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="space-y-4 border border-dark-gray rounded-md p-5">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 flex-shrink-0 rounded-[8px] grid place-items-center bg-[#EAECF0]">
                  <Image height={32} width={32} src="/images/icons/icon-29.svg" alt="icon" />
                </div>
                <h6 className="text-xl font-sat font-bold text-[#002D40]">Frequently asked questions</h6>
              </div>
              <PageLink
                href={`/faqs`}
                className="h-[46px] text-base font-medium font-sat border-[1px] border-solid border-coral-red"
                variant="danger-outline"
                aria-label="See frequently asked questions"
              >
                See FAQs
              </PageLink>
            </div>
            <div className="space-y-4 border border-dark-gray rounded-md p-5">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-[8px] grid place-items-center bg-[#EAECF0]">
                  <Image height={32} width={32} src="/images/icons/icon-30.svg" alt="icon" />
                </div>
                <h6 className="text-xl font-sat font-bold text-[#002D40]">My Profile</h6>
              </div>
              <PageLink
                href={`/${endpointKeys[user?.role]}/${user?.id}`}
                className="h-[46px] text-base font-medium font-sat border-[1px] border-solid border-coral-red"
                variant="danger-outline"
                aria-label="Visit my profile"
              >
                Visit My Profile
              </PageLink>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
