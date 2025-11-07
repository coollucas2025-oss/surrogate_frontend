"use client";

import { social1 } from "@/data/data";
import { footerNavigation1, footerNavigation2 } from "@/data/footer-navigation";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const path = usePathname();

  return (
    <>
      <footer className="footer-top pt-20 mt-auto">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 pb-20 space-y-10 lg:space-y-0">
            <div className="space-y-6">
              <Link href="/" className="max-w-[190px] w-full">
                <Image
                  height={52}
                  width={190}
                  className="max-w-[190px] w-full"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  src="/images/findsurrogate-logo.webp"
                  alt="footer-logo"
                  loading="lazy"
                />
              </Link>
              <p className="text-base text-[#002D40] leading-[150%] font-normal font-sat">
                Independent Surrogacy Made Simple!
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              <div className="space-y-4">
                <h6 className="text-base text-[#FF414D] font-sat font-bold leading-[150%]">
                  Important Links
                </h6>
                <ul className="space-y-2">
                  {footerNavigation1?.map((item, i) => (
                    <li key={i}>
                      <Link
                        href={item.href}
                        className="text-sm text-dark-teal font-sat leading-[150%] font-medium hover:text-coral-red transition-colors duration-500"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-4">
                <h6 className="text-base text-coral-red font-bold font-sat leading-[150%]">Support</h6>
                <ul className="space-y-2">
                  {footerNavigation2?.map((item, i) => (
                    <li key={i}>
                      <Link
                        href={item.href}
                        className={cn(
                          "text-sm text-dark-teal leading-[150%]  font-sat font-medium hover:text-coral-red transition-colors duration-500",
                          path === item.href && "text-coral-red"
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-4">
                <h6 className="text-base text-coral-red font-bold font-sat  leading-[150%]">Follow Us</h6>
                <ul className="space-y-2">
                  {social1?.map((item, i) => (
                    <li key={i}>
                      <Link
                        href={item.link}
                        className="text-sm text-bright-cyan leading-[150%] font-sat font-medium flex items-center gap-3 hover:text-coral-red transition-colors duration-300"
                      >
                        <item.icon /> {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <div className="flex md:flex-row flex-col-reverse gap-4 items-center justify-between pt-8 pb-8 border-t border-t-dark-teal">
            <p className="text-sm leading-[150%] text-dark-teal font-sat font-normal">
              © 2025{" "}
              <Link href="/" className="font-bold">
                FindSurrogate.com
              </Link>
              . All rights reserved.
            </p>
            <ul className="flex items-center gap-6">
              <li>
                <Link
                  href="/privacy"
                  className="text-sm font-normal leading-[150%] font-sat text-dark-teal hover:text-coral-red transition-colors duration-500"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-sm font-sat font-normal leading-[150%] text-dark-teal hover:text-coral-red transition-colors duration-500"
                >
                  Terms of Use
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </>
  );
}
