"use client";

import { useToggleFavorite } from "@/api";
import { useAuth } from "@/app/authProvider";
import useChat from "@/hooks/state/useChat";
import useToggle from "@/hooks/state/useToggle";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FaRegHeart } from "react-icons/fa";
import { LuMessageSquareText } from "react-icons/lu";

export default function SurrogacyAgencyCard({ data }) {
  const { isAuthenticated } = useAuth();
  const { toggleModal } = useToggle();
  const { setWithUser } = useChat();
  const router = useRouter();
  const toggleFavoriteMutation = useToggleFavorite();

  // Favorite handler function
  const favoriteHandler = async () => {
    if (!isAuthenticated) {
      toggleModal(true);
      return;
    }

    await toggleFavoriteMutation.mutateAsync({
      favoritedId: data.id
    });
  };

  // Message handler function
  const messageHandler = () => {
    if (!isAuthenticated) {
      toggleModal(true);
      return;
    }

    setWithUser({
      name: data.name,
      photo: data.photo,
      id: data.id,
    });
    router.push(`/dashboard/messages`);
  };

  // Profile handler function
  const handler = () => {
    if (!isAuthenticated) {
      toggleModal(true);
      return;
    }

    router.push(`/agencies/${data.id}`);
  };

  return (
    <>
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
              onClick={favoriteHandler}
              disabled={toggleFavoriteMutation.isPending}
              aria-label="Add to favorites"
              className={cn(
                "h-8 w-8 bg-white rounded-md grid place-items-center text-coral-red hover:bg-coral-red hover:text-white transition-all duration-300 shadow-md",
                data.favorite ? "bg-coral-red text-white" : "bg-white"
              )}
            >
              <FaRegHeart />
            </button>
            <button
              type="button"
              onClick={messageHandler}
              aria-label="Send message"
              className="h-8 w-8 bg-white rounded-md grid place-items-center text-coral-red hover:bg-coral-red hover:text-white transition-all duration-300 shadow-md"
            >
              <LuMessageSquareText />
            </button>
          </div>
        </div>
        <div className="pt-[10px] px-[10px] pb-6 space-y-5">
          <div className="space-y-1">
            <button type="button" onClick={handler} aria-label="View profile">
              <h6 className="text-xl font-bold text-dark-teal">{data?.name}</h6>
            </button>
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
    </>
  );
}
