// findsurrogate-frontend\components\common\cards\ProfileCard.tsx
'use client'
import { Profile } from "@/types/profile";
import { useToggleFavorite } from "@/api/favorites";
import { useAuth } from "@/app/authProvider";
import useChat from "@/hooks/state/useChat";
import { cn } from "@/lib/utils";
import helper from "@/lib/helper";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { LuMessageSquareText } from "react-icons/lu";
import { MdBlock } from "react-icons/md";
import useModal from "@/hooks/state/useModal";
import useMembership from "@/hooks/state/useMembership";
import useToggle from "@/hooks/state/useToggle";
import { useState, useEffect } from "react";

interface ProfileCardProps {
  profile: Profile;
  onView?: (profile: Profile) => void;
  onFavoriteToggle?: (id: number) => void;
  showBlockButtons?: boolean;
  onUnblock?: (id: number) => void;
}

const endpointKeys = {
  PARENT: "/parents",
  SURROGATE: "/surrogates",
  AGENCY: "/agencies",
};

export default function ProfileCard({
  profile,
  onView,
  onFavoriteToggle,
  showBlockButtons,
  onUnblock
}: ProfileCardProps) {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const { setWithUser } = useChat();
  const { setPremiumUpgradeOpen, setIdVerificationOpen, setBlockUserOpen } = useModal();
  const toggleFavoriteMutation = useToggleFavorite();
  const { isPremium, isVerified } = useMembership();
  const { toggleModal } = useToggle();

  // Local state to track favorite status for immediate UI feedback
  const [isFavorite, setIsFavorite] = useState(profile.favorite);

  // Update local state when profile prop changes
  useEffect(() => {
    setIsFavorite(profile.favorite);
  }, [profile.favorite]);

  const checkPremium = () => {
    if (!user) {
      toggleModal(true);
      return false;
    }

    switch (user.role) {
      case 'PARENT':
        if (profile.role === "AGENCY") {
          return true;
        }
      // break;
      case 'AGENCY':
        if (!isPremium) {
          setPremiumUpgradeOpen(true);
          return false;
        }
        break;

      case 'SURROGATE':
        // if (!isVerified) {
        //   setIdVerificationOpen(true);
        //   return false;
        // }
        break;

      default:
        router.push("/login");
        return false;
    }

    return true;
  };

  const handleFavorite = async () => {
    if (!user) {
      toggleModal(true);
      return;
    }

    // Immediately update UI state
    setIsFavorite(!isFavorite);

    if (onFavoriteToggle) {
      onFavoriteToggle(profile.id);
      console.log("favorite", profile.id);
    } else {
      toggleFavoriteMutation.mutate({
        favoritedId: profile.id
      }, {
        // If the mutation fails, revert the UI state
        onError: () => {
          setIsFavorite(isFavorite);
        }
      });
    }
  };

  const handleUnblock = () => {
    // Open the block user modal for confirmation instead of immediately unblocking
    setBlockUserOpen(true, profile.id);
  };

  // Handler for messaging a profile
  const handleMessage = () => {
    // If user is not logged in, show login modal
    if (!user) {
      toggleModal(true);
      return;
    }

    // If user is premium or agency profiles don't require premium, navigate directly to messages
    if (isPremium || (user.role === 'PARENT' && profile.role === "AGENCY")) {
      setWithUser(profile.agencyId ? {
        id: profile.agencyUserId,
        name: profile.agencyName,
        photo: profile.agencyAvatar,
        role: 'AGENCY'
      } : {
        id: profile.id,
        name: profile.name,
        photo: profile.avatar,
        role: profile.role,
      });

      router.push(`/dashboard/messages`);
      return;
    }

    // Allow free parents to chat with agency-represented surrogates
    if (user.role === 'PARENT' && profile.role === 'SURROGATE' && profile.agencyId) {
      setWithUser(profile.agencyId ? {
        id: profile.agencyUserId,
        name: profile.agencyName,
        photo: profile.agencyAvatar,
        role: 'AGENCY'
      } : {
        id: profile.id,
        name: profile.name,
        photo: profile.avatar,
        role: profile.role,
      });

      router.push(`/dashboard/messages`);
      return;
    }

    // For non-premium users, show the premium upgrade modal
    if (user.role === 'AGENCY' || user.role === 'PARENT') {
      setPremiumUpgradeOpen(true);
      return;
    }

    // For surrogates, check verification if needed
    if (user.role === 'SURROGATE') {
      // Uncomment if verification is required
      // if (!isVerified) {
      //   setIdVerificationOpen(true);
      //   return;
      // }

      // If no verification required or user is verified
      setWithUser(profile.agencyId ? {
        id: profile.agencyUserId,
        name: profile.agencyName,
        photo: profile.agencyAvatar,
        role: 'AGENCY'
      } : {
        id: profile.id,
        name: profile.name,
        photo: profile.avatar,
        role: profile.role,
      });

      router.push(`/dashboard/messages`);
    }
  };

  // Handler for viewing a profile
  const handleView = () => {
    if (!isAuthenticated) {
      toggleModal(true);
      return;
    }

    if (onView) {
      onView(profile);
    } else {
      router.push(`${endpointKeys[profile.role.toUpperCase()]}/${profile.id}`);
    }
  };

  return (
    <div className="rounded-xl overflow-hidden shadow-lg bg-white hover:-translate-y-2 md:min-h-[377px] md:h-[377px] transition-all duration-500">
      <div className="h-[180px] sm:h-[258px] overflow-hidden relative bg-stone-100">
        {profile?.avatar && (
          <div onClick={handleView} className="w-full h-full cursor-pointer">
            <Image
              src={profile.avatar}
              alt={profile.name || "name"}
              width={248}
              height={300}
              className="image-fill-cover"
              priority
              fetchPriority="high"
              sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
            />
          </div>
        )}
        <div className="absolute top-[18px] right-[18px] space-y-[6px] z-10">
          {showBlockButtons ? (
            <button
              type="button"
              onClick={handleUnblock}
              aria-label="Unblock user"
              className="h-8 w-8 bg-white rounded-md grid place-items-center text-coral-red hover:bg-coral-red hover:text-white transition-all duration-500 shadow-md font-sat"
            >
              <MdBlock />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleFavorite}
                disabled={toggleFavoriteMutation.isPending && !onFavoriteToggle}
                aria-label="Add to favorites"
                className={cn(
                  "h-8 w-8 rounded-md grid place-items-center transition-all duration-500 shadow-md",
                  isFavorite
                    ? "bg-coral-red text-white"
                    : "bg-white text-coral-red hover:bg-coral-red hover:text-white"
                )}
              >
                {isFavorite ? <FaHeart /> : <FaRegHeart />}
              </button>
              <button
                type="button"
                onClick={handleMessage}
                aria-label="Send message"
                className="h-8 w-8 bg-white rounded-md  grid place-items-center text-coral-red hover:bg-coral-red hover:text-white transition-all duration-300 shadow-md"
              >
                <LuMessageSquareText />
              </button>
            </>
          )}
        </div>
        {profile.isVerified && (
          <p className="text-xs uppercase text-white font-sat bg-[#16A34A] absolute top-[18px] left-0 py-2 px-4">
            VERIFIED
          </p>
        )}
        {profile.role !== 'AGENCY' && profile.agencyId && (
          <p className="text-xs uppercase text-white font-sat bg-[#FE9D35] absolute top-[18px] left-0 py-2 px-4">
            Agency Represented
          </p>
        )}
      </div>
      <div className="pt-[12px] px-[12px] pb-[10px] sm:pb-4 space-y-1 sm:space-y-4">
        <div className="space-y-1">
          <button type="button" onClick={handleView} aria-label="View profile">
            {/* <h3 className="text-xl font-bold text-dark-teal break-words overflow-hidden max-w-full whitespace-normal">
              {profile?.firstName || profile?.name?.split(' ')[0] || profile?.name}
            </h3> */}
            <h3
              className="text-lg md:text-xl font-bold text-[#002D40] font-sat leading-[150%] max-w-full overflow-hidden break-words whitespace-normal"
            >
              {(() => {
                const name =
                  profile.role === "AGENCY"
                    ? profile.agencyName || profile.name
                    : profile?.firstName || profile?.name?.split(" ")[0] || profile?.name;

                // ✅ If name length > 15, truncate text manually
                return name?.length > 20 ? `${name.slice(0, 20)}...` : name;
              })()}
            </h3>


          </button>
          {(profile.role === 'SURROGATE' || profile.role === 'PARENT') &&
            <p className="text-sm text-[#215B62] font-normal font-sat leading-[150%]">
              {helper.getSurrogacyTypeLabel(profile.surrogacyType)}
            </p>
          }
        </div>
        <div className="flex items-center gap-4">
          <Image
            height={16}
            width={16}
            src="/images/icons/iocation-marker-outline.svg"
            alt="location icon"
            priority
            fetchPriority="high"
          />
          <p className="text-xs md:text-sm text-[#215B62] font-normal font-sat leading-[150%]">
            {profile.country}, {profile.state}
          </p>
        </div>
      </div>
    </div>
  );
}