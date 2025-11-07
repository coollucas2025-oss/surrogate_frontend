"use client";

import TakeControl from "@/components/common/sections/take-control";
import PricePlan from "@/components/pages/memberships/price-plan";
// import { redirect } from "next/navigation";
import { useAuth } from "@/app/authProvider";
// import useMembership from "@/hooks/state/useMembership";

export default function Memberships() {
  const { loading } = useAuth();
  // const { subscription } = useMembership();

  if (loading) {
    return <div>Loading...</div>;
  }

  // if (subscription?.status === "ACTIVE") {
  //   redirect("/dashboard");
  // }

  return (
    <>
      <PricePlan title="Find Your Perfect Surrogate with No Hidden Fees. " />
      <TakeControl title="Become a Premium Member and Boost Your Chances of Finding Your Ideal Surrogate by 10x" />
    </>
  );
}
