"use client";

import ListingArea from "@/components/pages/(dashboard)/my-listing/listing-area";
import { redirect } from "next/navigation";
import { useAuth } from "@/app/authProvider";
import { useEffect } from "react";
import { useGetMyParentMembers, useGetMySurrogateMembers } from "@/api/agencies";

export default function MyListing() {
  const { user } = useAuth();

  useEffect(() => {
    if (user && user.role !== "AGENCY") {
      redirect("/dashboard");
    }
  }, [user]);

  const { data: parentMembers = [], isLoading: isParentsLoading } = useGetMyParentMembers();

  const { data: surrogateMembers = [], isLoading: isSurrogatesLoading } = useGetMySurrogateMembers();

  const isLoading = isParentsLoading || isSurrogatesLoading;

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <ListingArea parentMembers={parentMembers} surrogateMembers={surrogateMembers} />
    </>
  );
}
