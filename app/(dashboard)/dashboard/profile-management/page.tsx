"use client";

import TopHeader from "@/components/pages/(dashboard)/dashboard/top-header";
import AgencyProfile from "@/components/pages/(dashboard)/profile-management/agency-profile";
import ParentProfile from "@/components/pages/(dashboard)/profile-management/parent-profile";
import SurrogateProfile from "@/components/pages/(dashboard)/profile-management/surrogate-profile";
import { useAuth } from "@/app/authProvider";
import { useEffect } from "react";

export default function ProfileManagement() {
  useEffect(() => {
    document.title = "Profile Management";
  }, []);

  const { user, loading } = useAuth();

  if (loading) {
    return <>Loading...</>;
  }

  return (
    <>
      {/* header area start */}
      <TopHeader title="Profile Management" subTitle="Update your profile details" />
      {/* header area end */}

      {user?.role === "PARENT" && <ParentProfile />}
      {user?.role === "SURROGATE" && <SurrogateProfile />}
      {user?.role === "AGENCY" && <AgencyProfile />}
    </>
  );
}
