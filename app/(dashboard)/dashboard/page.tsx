"use client";
import NewParents from "@/components/pages/(dashboard)/dashboard/new-parents";
import Likes from "@/components/pages/(dashboard)/dashboard/likes";
import MyMessages from "@/components/pages/(dashboard)/dashboard/my-messages";
import QuickLinks from "@/components/pages/(dashboard)/dashboard/parents/quick-links";
import TopMembershipStatus from "@/components/pages/(dashboard)/dashboard/top-membership-status";
import helper from "@/lib/helper";
import { useAuth } from "@/app/authProvider";
import NewSurrogates from "@/components/pages/(dashboard)/dashboard/new-surrogate";
import MyListingTable from "@/components/pages/(dashboard)/dashboard/agency/my-listing-table";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <>
      <TopMembershipStatus />
      {helper.hasRole(user, ["SURROGATE"]) && <NewParents />}
      {helper.hasRole(user, ["AGENCY", "PARENT"]) && <NewSurrogates />}
      {helper.hasRole(user, ["AGENCY"]) && <MyListingTable />}
      {helper.hasRole(user, ["PARENT", "SURROGATE"]) && (
        <>
          <MyMessages />
          <Likes />
        </>
      )}
      <QuickLinks />
    </>
  );
}
