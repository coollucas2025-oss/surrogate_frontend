"use client";

import TopHeader from "@/components/pages/(dashboard)/dashboard/top-header";
import CompleteAgencyProfile from "@/components/pages/(dashboard)/complete-profile/completeagency-profile";
import { useAuth } from "@/app/authProvider";
import { useEffect } from "react";
import CompleteSurrogateProfile from "@/components/pages/(dashboard)/complete-profile/completesurrogate-profile";
import CompleteParentProfile from "@/components/pages/(dashboard)/complete-profile/completeparent-profile";
export default function CompleteProfile() {
  useEffect(() => {
    document.title = "Complete Your Profile";
  }, []);

  const { user, loading } = useAuth();

  if (loading) {
    return <>Loading...</>;
  }

  return (
    <>
      {/* header area start */}
      <TopHeader title="Complete Your Profile" subTitle="Complete your profile details" />
      {/* header area end */}

      {user?.role === "PARENT" && <CompleteParentProfile />}
      {user?.role === "SURROGATE" && <CompleteSurrogateProfile />}
      {user?.role === "AGENCY" && <CompleteAgencyProfile />}
    </>
  );
}
