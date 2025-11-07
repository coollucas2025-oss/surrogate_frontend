"use client";

import TopHeader from "@/components/pages/(dashboard)/dashboard/top-header";
import { useAuth } from "@/app/authProvider";
import { useEffect } from "react";
import PremiumBenefits from "@/components/pages/(dashboard)/premium-subscription/premiumibenefits";
export default function PremiumSubscription() {
  useEffect(() => {
    document.title = "Subscription & Benefits";
  }, []);

  const { user, loading } = useAuth();

  if (loading) {
    return <>Loading...</>;
  }

  return (
    <>
      {/* header area start */}
      <TopHeader title="Subscription & Benefits" subTitle="Manage your subscriptions and benefits" />
      {/* header area end */}

      {/* {user?.role === "PARENT" && <ParentProfile />}
      {user?.role === "SURROGATE" && <SurrogateProfile />} */}
      {user?.role === "AGENCY" && <PremiumBenefits />}
    </>
  );
}
