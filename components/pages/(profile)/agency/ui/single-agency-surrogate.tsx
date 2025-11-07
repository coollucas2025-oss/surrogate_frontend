"use client";

import { useGetSurrogateMembers } from "@/api/agencies";
import ProfileCard from "@/components/common/cards/ProfileCard";

export default function SingleAgencySurrogate({ id }) {
  const { data } = useGetSurrogateMembers(id);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
        {data?.length > 0 ? (
          data?.map((item, i) => (
            <ProfileCard
              key={i} 
              profile={item}
            />
          ))
        ) : (
          <p className="text-coral-red text-lg font-normal text-center md:text-left font-sat py-4 md:py-2 md:w-[620px]">
            This agency hasn’t added any profiles yet. Check back soon or contact them for available profiles.
          </p>
        )}
      </div>
    </>
  );
}
