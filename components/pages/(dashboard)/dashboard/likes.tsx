"use client";
import Image from "next/image";
import { useFavorites, useFollowers } from "@/api";
import { Skeleton } from "@/components/ui/skeleton";

export default function Likes() {
  const { data: favorites, isLoading: favoritesLoading } = useFavorites();
  const { data: followers, isLoading: followersLoading } = useFollowers();

  return (
    <>
      <div className="py-4 px-4 md:py-4 md:px-8">
        <div className="space-y-5">
          <div className="space-y-2">
            <h6 className="text-xl text-[#002D40] font-sat font-bold leading-[150%]">Likes</h6>
            <p className="text-lg font-sat font-normal text-[#002D40]">My favorites and who favorited me</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-[8px] border border-dark-gray rounded-md p-5">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 flex-shrink-0 rounded-[8px] grid place-items-center bg-[#EAECF0]">
                  <Image height={32} width={32} src="/images/icons/icon-28.svg" alt="icon" />
                </div>
                <h6 className="font-sat text-[#002D40] text-2xl">{favoritesLoading ? <Skeleton className="h-6 w-12" /> : favorites?.length || 0}</h6>
              </div>
              <p className="text-lg font-sat font-medium text-[#002D40]">Your Liked Profiles</p>
            </div>
            <div className="space-y-[8px] border border-dark-gray rounded-md p-5">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-[8px] grid place-items-center bg-[#EAECF0]">
                  <Image height={32} width={32} src="/images/icons/icon-28.svg" alt="icon" />
                </div>
                <h6 className="font-sat text-[#002D40] text-2xl">{followersLoading ? <Skeleton className="h-6 w-12" /> : followers?.length || 0}</h6>
              </div>
              <p className="text-lg font-sat font-medium text-[#002D40]">Liked You</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
