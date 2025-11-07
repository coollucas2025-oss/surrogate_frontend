"use client";

import helper from "@/lib/helper";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { LuMessageSquareText } from "react-icons/lu";

export default function SurrogateCard(
  {
    data,
    favoriteHandler,
    messageHandler,
    handler
  }: { data: any, favoriteHandler: () => void, messageHandler: () => void, handler: () => void }
) {
  return (
    <div className="rounded-xl overflow-hidden shadow-lg bg-white hover:-translate-y-2 transition-all duration-300">
      <div className="h-[240px] overflow-hidden relative bg-stone-100">
        {data?.avatar && (
          <Image
            src={data.avatar}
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
            aria-label="Add to favorites"
            className={cn(
              "h-8 w-8 bg-white rounded-md grid place-items-center text-coral-red hover:bg-coral-red hover:text-white transition-all duration-300 shadow-md",
              // data.favorite ? "bg-coral-red text-white" : "bg-white"
            )}
          >
            {data.favorite ? <FaHeart /> : <FaRegHeart />}
            {/* <FaRegHeart /> */}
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
        {data.isVerified && (
          <p className="text-xs uppercase text-white bg-[#16A34A] absolute top-[18px] left-0 py-2 px-4">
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
          <button type="button" onClick={handler} aria-label="View profile">
            <h3 className="text-xl font-bold text-dark-teal">{data?.name}</h3>
          </button>
          <p className="text-xs text-[#215B62]">
            {helper.getSurrogacyTypeLabel(data.surrogacyType)}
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
