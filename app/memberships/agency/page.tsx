"use client";

import PricePlan from "@/components/pages/memberships/price-plan";
// import { redirect } from "next/navigation";
// import useMembership from "@/hooks/state/useMembership";

export default function Memberships() {
  // const { isPremium } = useMembership();

  // if (isPremium) {
  //   redirect("/dashboard");
  // }

  return (
    <>
      <PricePlan title="Recruit More Surrogates and Intended Parents" />
    </>
  );
}
