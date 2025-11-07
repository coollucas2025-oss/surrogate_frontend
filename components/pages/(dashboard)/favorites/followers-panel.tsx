"use client";
import ProfileCard from "@/components/common/cards/ProfileCard";
import { useFollowers } from "@/api";

export default function FollowersPanel() {
  const { data: followers, isLoading: followersLoading } = useFollowers();

  if (followersLoading)
    return (
      <div className="h-full grid place-items-center">
        <p className="text-coral-red font-sat">Loading...</p>
      </div>
    );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {followers && followers.length > 0 ? (
        followers.map((profile) => (
          <ProfileCard
            key={profile.id}
            profile={profile}
          />
        ))
      ) : (
        <p className="text-coral-red text-lg font-normal text-center md:text-left font-sat py-4 md:py-2 md:w-[630px]">
          Nobody has favorited you yet. Update your profile to get noticed.
        </p>
      )}
    </div>
  );
}
