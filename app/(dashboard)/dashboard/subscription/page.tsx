"use client";

import TopHeader from "@/components/pages/(dashboard)/dashboard/top-header";
import { useAuth } from "@/app/authProvider";
import { useEffect } from "react";
import SubscriptionAndBenefits from "@/components/pages/(dashboard)/subscription/subscription-benefits";
export default function SubscriptionBenefits() {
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
      {user?.role === "AGENCY" && <SubscriptionAndBenefits />}
    </>
  );
}
