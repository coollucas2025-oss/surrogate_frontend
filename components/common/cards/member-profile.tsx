// findsurrogate-frontend\components\common\cards\member-profile.tsx
"use client";
import Button from "@/components/ui/button";
import PageLink from "@/components/ui/page-link";
import useChat from "@/hooks/state/useChat";
import useModal from "@/hooks/state/useModal";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FaRegHeart, FaHeart } from "react-icons/fa";
import { GrLocation } from "react-icons/gr";
import { MdOutlineReport } from "react-icons/md";
import { RiUserForbidLine, RiUserUnfollowLine } from "react-icons/ri";
import { useToggleFavorite } from "@/api/favorites";
import { useCheckIfBlocked, useCheckIfReported } from "@/api/blockReport";
import { MemberProfileProp } from "@/types/profile";
import { useEffect, useState } from "react";

export default function MemberProfile({ data }: { data: MemberProfileProp }) {
  const { setWithUser } = useChat();
  const { setReportOpen, setBlockUserOpen } = useModal();
  const toggleFavoriteMutation = useToggleFavorite();
  const [isLoaded, setIsLoaded] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  const router = useRouter();

  const { data: blockStatus, isLoading: blockStatusLoading } = useCheckIfBlocked(data?.id, {
    enabled: !!data?.id && !data?.agencyId,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false
  });

  const [isReported, setIsReported] = useState(false);
  const { data: reportStatus, refetch: refetchReportStatus } = useCheckIfReported(data?.id, {
    enabled: !!data?.id && !data?.agencyId,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false
  });

  useEffect(() => {
    if (data?.favorite !== undefined) {
      setIsFavorite(!!data.favorite);
      setIsLoaded(true);
    }

    // Manually trigger the report status fetch when component loads
    if (data?.id) {
      refetchReportStatus();
    }
  }, [data?.favorite, data?.id, data?.agencyId, refetchReportStatus]);

  // Separate useEffect to handle reportStatus updates
  useEffect(() => {
    if (reportStatus?.reported !== undefined) {
      setIsReported(reportStatus.reported);
    }
  }, [reportStatus?.reported]);

  const messageHandler = () => {
    if (!data?.id) return;

    setWithUser(data.agencyUserId ? {
      id: data.agencyUserId,
      name: data.agencyName,
      photo: data.agencyAvatar,
      role: "AGENCY",
    } : {
      id: data.id,
      name: data.name,
      photo: data.avatar,
      role: data.role,
    });
    router.push(`/dashboard/messages`);
  };

  const favoriteHandler = async () => {
    if (!data?.id || blockStatus?.blocked) return;

    setIsFavorite(prevState => !prevState);

    toggleFavoriteMutation.mutate({
      favoritedId: data.id
    });
  };

  const reportHandler = () => {
    if (!data?.id) return;
    setReportOpen(true, data.id);
  };

  const blockHandler = () => {
    if (!data?.id) return;
    setBlockUserOpen(true, data.id);
  };

  const showInteractionButtons = !!data?.id;

  const isBlocked = blockStatus?.blocked || false;

  return (
    <div className="ui-shadow md:px-5 md:py-8 p-6 rounded-lg space-y-6 border-ui-gray-300  border border-solid">
      <div className="h-[120px] w-[120px] rounded-full bg-stone-100 mx-auto relative">
        <Image
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          src={data?.avatar || "/images/avatar.png"}
          alt="profile"
          width={120}
          height={120}
          className={cn(
            "image-fill-cover rounded-full transition-opacity",
            isBlocked && "opacity-60"
          )}
          priority
        />
        {isBlocked && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 rounded-full">
            <RiUserUnfollowLine className="text-white text-3xl" />
          </div>
        )}
      </div>

      <div className="text-center space-y-1">
        <h3 className="text-2xl font-bold font-cab leading-[130%]">{data?.name}</h3>
        <div className="flex items-center gap-2 justify-center">
          <GrLocation className="text-coral-red" />
          <p className="text-sm text-[#002D40] font-normal leading-[150%] font-sat">
            {data?.location}, {data?.state}
          </p>
        </div>
        {isBlocked && (
          <div className="mt-2 text-sm text-coral-red font-medium font-sat">
            You&apos;ve blocked this user
          </div>
        )}
      </div>

      {showInteractionButtons && (
        <>
          <div className="space-y-2">
            <Button
              type="button"
              onClick={messageHandler}
              className="w-full font-bold font-sat"
              variant={isBlocked ? "outline" : "danger"}
              disabled={isBlocked}
            >
              {isBlocked
                ? "USER BLOCKED"
                : data.role === "AGENCY" || !!data.agencyId
                  ? "CONTACT AGENCY"
                  : "MESSAGE"}
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {/* Favorite Button */}
            <button
              aria-label="Add to favorites"
              type="button"
              onClick={favoriteHandler}
              disabled={!isLoaded || isBlocked}
              className={cn(
                "h-12 border border-coral-red rounded-md grid place-items-center text-coral-red hover:bg-coral-red hover:text-white transition-all duration-300",
                isFavorite && "bg-coral-red text-white",
                (!isLoaded || isBlocked) && "opacity-50 cursor-not-allowed"
              )}
              title={isFavorite ? "Remove from favorites" : "Add to favorites"}
            >
              {isFavorite ? <FaHeart className="text-xl" /> : <FaRegHeart className="text-xl" />}
            </button>

            {/* Report Button */}
            <button
              aria-label="Report user"
              type="button"
              onClick={reportHandler}
              disabled={isBlocked}
              className={cn(
                "h-12 border border-coral-red rounded-md grid place-items-center text-coral-red hover:bg-coral-red hover:text-white transition-all duration-300",
                isReported && "bg-coral-red text-white",
                isBlocked && "opacity-50 cursor-not-allowed"
              )}
              title={isReported ? "User reported" : "Report user"
              }
            >
              <MdOutlineReport className="text-xl" />
            </button>

            {/* Block Button */}
            <button
              aria-label="Block user"
              type="button"
              onClick={blockHandler}
              className={cn(
                "h-12 border border-coral-red rounded-md grid place-items-center text-coral-red hover:bg-coral-red hover:text-white transition-all duration-300",
                isBlocked && "bg-coral-red text-white"
              )}
              title={isBlocked ? "Unblock user" : "Block user"}
            >
              <RiUserForbidLine className="text-xl" />
            </button>
          </div>
        </>
      )}

      {/* Agency representation */}
      {data?.agencyId && !data?.id && (
        <PageLink
          href={`/agencies/${data.agencyId}`}
          className="w-full"
          variant="danger-outline"
        >
          VIEW AGENCY&apos;S PROFILE
        </PageLink>
      )}
    </div>
  );
}
