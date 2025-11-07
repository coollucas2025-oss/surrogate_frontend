"use client";

import ProfileCard from "@/components/common/cards/ProfileCard";
import { useFeaturedProfiles } from "@/api/profiles";
import { Skeleton } from "@/components/ui/skeleton";

export default function NewSurrogates() {
  const {
    data,
    isLoading,
    error
  } = useFeaturedProfiles('SURROGATE', {
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });

  if (error) {
    return <div className="text-center text-coral-red font-sat">Failed to load surrogates</div>;
  }

  return (
    <div className="py-4 px-4 md:py-8 md:px-8">
      <div className="space-y-5">
        <div className="space-y-2">
          <h6 className="text-xl text-[#002D40] font-sat font-bold leading-[150%]">New Surrogates</h6>
          <p className="text-lg font-sat font-normal text-[#002D40]">Meet the latest surrogates who&apos;ve become part of our community</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ">
          {isLoading ? (
            // Show skeleton loaders while loading
            Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="rounded-xl overflow-hidden shadow-lg bg-white">
                <Skeleton className="h-[240px] w-full" />
                <div className="p-4 space-y-4">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            ))
          ) : (
            data?.profiles?.slice(0, 3).map((profile) => (
              <ProfileCard
                key={profile.id}
                profile={profile}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
