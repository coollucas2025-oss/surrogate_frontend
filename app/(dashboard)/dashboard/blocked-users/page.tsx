"use client";

import ProfileCard from "@/components/common/cards/ProfileCard";
import { useBlockedUsers } from "@/api/blockReport";
import BlockUserModal from "@/components/common/modals/block-user-modal";

export default function BlockedUsersPanel() {
  const { data, isLoading, refetch } = useBlockedUsers();

  if (isLoading)
    return (
      <div className="h-full grid place-items-center">
        <p className="text-coral-red font-sat text-lg font-medium">Loading...</p>
      </div>
    );

  return (
    <>
      <div className="px-3 md:px-8 pt-4 md:pb-3 md:pt-3 mb-6 md:mb-0 border-b border-solid">
        <h2 className="mb-[12px] font-bold text-[#002D40] font-cab text-[28px] md:text-[32px] leading-[130%]">Blocked Users</h2>
      </div>
      <div className="px-3 md:px-8 mt-8 md:mt-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.length > 0 ? (
            data?.map((profile, i) => (
              <ProfileCard
                key={profile.id}
                profile={profile}
                showBlockButtons={true}
              />
            ))
          ) : (
            <p className="text-coral-red text-lg font-normal text-center md:text-left font-sat py-4 md:py-2">No blocked users found</p>
          )}
        </div>
      </div>
      {/* Include the BlockUserModal component */}
      <BlockUserModal />
    </>
  );
}
