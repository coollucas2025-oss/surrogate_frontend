"use client";

import { useToggleFavorite } from "@/api";
import { useAuth } from "@/app/authProvider";
import useChat from "@/hooks/state/useChat";
import useToggle from "@/hooks/state/useToggle";
import helper from "@/lib/helper";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FaRegHeart } from "react-icons/fa";
import { LuMessageSquareText } from "react-icons/lu";

const endpointKeys = {
  PARENT: "/parents",
  SURROGATE: "/surrogates",
  AGENCY: "/agencies",
};

export default function FavoriteCard({ data }) {
  const { user } = useAuth();
  const { toggleModal } = useToggle();
  const { setWithUser } = useChat();
  const router = useRouter();
  const toggleFavoriteMutation = useToggleFavorite();

  // Function to check if token exists and toggle modal
  const checkTokenAndToggleModal = () => {
    if (!user) {
      toggleModal(true);
      return false;
    }
    return true;
  };

  // Function to handle favorite action
  const handleFavorite = async () => {
    if (!checkTokenAndToggleModal()) return;

    await toggleFavoriteMutation.mutateAsync({
      favoritedId: data.id
    });
  };

  // Function to handle message action
  const handleMessage = () => {
    if (!checkTokenAndToggleModal()) return;
    const targetId = data.userId && !data.agencyId ? data.id : data.agencyId;
    // router.push(`/dashboard/messages/${targetId}`);
    // if (data.userId && !data.agencyId) {
    // }
    setWithUser({
      name: data.name,
      photo: data.photo,
      id: targetId,
    });
    router.push(`/dashboard/messages`);
  };

  // Function to handle profile redirection
  const handleProfileRedirect = () => {
    if (!checkTokenAndToggleModal()) return;
    const type = getRole();
    router.push(`${endpointKeys[type]}/${data.id}`);
  };

  // Function to determine profile type based on role
  const getRole = () => {
    const memberTypes = {
      PARENT: "parent",
      SURROGATE: "surrogate",
      AGENCY: "agency",
    };
    return memberTypes[data.role];
  };

  return (
    <div className="rounded-xl overflow-hidden shadow-lg bg-white hover:-translate-y-2 transition-all duration-300">
      <div className="h-[240px] overflow-hidden relative bg-stone-100">
        {data?.photo && (
          <Image
            src={data.photo}
            alt="profile"
            width={400}
            height={300}
            className="image-fill-cover"
            priority
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
          />
        )}
        <div className="absolute top-[18px] right-[18px] space-y-[6px]">
          <button
            type="button"
            onClick={handleFavorite}
            disabled={toggleFavoriteMutation.isPending}
            aria-label="Add to favorites"
            className={cn(
              "h-8 w-8 rounded-md grid place-items-center hover:bg-coral-red hover:text-white transition-all duration-300 shadow-md",
              data.favorite ? "bg-coral-red text-white" : "bg-white text-coral-red"
            )}
          >
            <FaRegHeart />
          </button>
          <button
            type="button"
            onClick={handleMessage}
            aria-label="Send message"
            className="h-8 w-8 bg-white rounded-md grid place-items-center text-coral-red hover:bg-coral-red hover:text-white transition-all duration-300 shadow-md"
          >
            <LuMessageSquareText />
          </button>
        </div>
        {data.isVerified && (
          <p className="text-xs uppercase text-white bg-ui-green absolute top-[18px] left-0 py-2 px-4">
            VERIFIED
          </p>
        )}
        {data.agencyId && (
          <p className="text-xs uppercase text-white bg-[#FE9D35] absolute top-[18px] left-0 py-2 px-4">
            Agency Represented
          </p>
        )}
      </div>
      <div className="pt-[10px] px-[10px] pb-6 space-y-5">
        <div className="space-y-1">
          <button type="button" onClick={handleProfileRedirect} aria-label="View profile">
            <h6 className="text-xl font-bold text-dark-teal">{data?.name}</h6>
          </button>
          <p className="text-xs text-[#215B62]">
            {helper.getSurrogacyTypeLabel(data.surrogacyType) || ""}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Image
            height={16}
            width={16}
            src="/images/icons/iocation-marker-outline.svg"
            alt="location icon"
            priority
          />
          <p className="text-xs text-[#215B62]">
            {data.country}, {data.state}
          </p>
        </div>
      </div>
    </div>
  );
}
