"use client";

import { ChatAction, useReactQueryGetPartners, useReactQueryChatPermission } from "@/api/chat";
import { cn } from "@/lib/utils";
import moment from "moment";
import Image from "next/image";
import { BiLock } from "react-icons/bi";
import { LuSearch } from "react-icons/lu";
import { useState } from "react";
import ChatSafetyAlert from "@/components/common/alerts/chat-safety-alert";
import { useMediaQuery } from "usehooks-ts";

export default function PartnerList({ setPartner, partner }) {
  const [search, setSearch] = useState("");
  const isMobile = useMediaQuery('(max-width: 768px)');
  const { partners, partnersLoading: loading, partnersError, partnersEmpty } = useReactQueryGetPartners();

  const filteredPartners = partners?.filter((row) => {
    if (!search) return true;
    const properties = ["name"];
    return properties.some((property) =>
      row[property].toString().toLowerCase().includes(search.toString().toLowerCase())
    );
  });

  const handleSearch = (event) => {
    const newString = event?.target.value;
    setSearch(newString);
  };

  if (loading) return <div className="h-full w-full flex items-center justify-center text-[#002D40] font-cab text-[28px] md:text-[32px] font-bold">Loading...</div>;

  if (partnersError) return <div className="h-full w-full flex items-center justify-center text-coral-red font-sat">Error loading conversations</div>;

  return (
    <div className={`h-full w-full flex flex-col ${!isMobile && 'border rounded-md border-dark-gray overflow-hidden'} bg-white`}>
      {/* Fixed header with "Chats" title and search */}
      <div className="flex-shrink-0 p-[16px] bg-white border-b border-gray-200">
        <h5 className="mb-[12px] font-bold text-[#002D40] font-cab text-[28px] md:text-[32px] leading-[130%]">Chats</h5>
        <div className="flex items-center gap-2 w-full rounded-lg border text-[#002D40] px-3 py-2 mb-[6px] font-medium font-sat h-[42px] border-[#EAEAEA] border-solid">
          <LuSearch className="text-coral-red" size={22} />
          <input
            className="h-full w-full focus:outline-none text-[#002D40] font-medim font-sat"
            type="search"
            placeholder="Search the person"
            value={search}
            onChange={handleSearch}
          />
        </div>
      </div>

      {/* Scrollable list of chat partners */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredPartners?.length > 0 ? (
          filteredPartners.map((item) => {
            const isActive = partner?.id === item.id;

            return (
              <PartnerItem
                key={item.id}
                item={item}
                isActive={isActive}
                setPartner={setPartner}
              />
            );
          })
        ) : (
          <div className="h-full flex items-center justify-center">
            <p className="text-coral-red text-center font-sat text-lg">
              {partnersEmpty ? "No conversations found" : "No results found for your search"}
            </p>
          </div>
        )}
      </div>

      {/* Safety Alert at bottom of panel on mobile */}
      {isMobile && (
        <div className="flex-shrink-0 mt-auto">
          <ChatSafetyAlert />
        </div>
      )}
    </div>
  );
}

function PartnerItem({ item, isActive, setPartner }) {
  const { isAllowed, deniedReason } = useReactQueryChatPermission(item.id, ChatAction.REPLY);

  const handlePartnerClick = () => {
    console.log('[PartnerItem] Selected partner:', item);

    // Log detailed info about agency data if present
    if (item.role === 'AGENCY_CLIENT' || item.agencyInfo) {
      console.log('[PartnerItem] Agency information:', {
        role: item.role,
        agencyInfo: item.agencyInfo || 'Not available',
        displayName: item.agencyInfo?.agencyName
          ? `${item.agencyInfo.agencyName}'s Surrogate`
          : "Agency's Surrogate Name"
      });
    }

    setPartner(item);
  };

  return (
    <div
      onClick={handlePartnerClick}
      className={cn(
        "flex items-center gap-4 border border-dark-gray py-2 px-2 rounded-md relative cursor-pointer hover:bg-gray-50",
        isActive && "bg-coral-red border-coral-red hover:bg-coral-red",
        !isAllowed && "cursor-not-allowed opacity-70"
      )}
    >
      {!isAllowed && (
        <div className="absolute top-2 right-2">
          <BiLock
            size={16}
            className={cn("text-coral-red", isActive && "text-white")}
            title={deniedReason || "Restricted"}
          />
        </div>
      )}
      <div className="h-12 w-12 rounded-full bg-stone-100 flex-shrink-0 relative overflow-hidden">
        <Image src={item.photo || "/images/avatar.png"} alt="profile" width={40} height={40} className="image-fill-cover" />
      </div>
      <div className="flex-grow overflow-hidden">
        <div className="flex items-center justify-between gap-2">
          <h6
            className={cn(
              "text-lg whitespace-nowrap overflow-hidden font-sat text-ellipsis",
              isActive && "text-white"
            )}
          >
            {item.name}
          </h6>
          <p
            className={cn(
              "text-coral-red text-xs flex-shrink-0 font-sat font-normal",
              isActive && "text-white"
            )}
          >
            {item.lastMessage?.createdAt ? moment(item.lastMessage?.createdAt).fromNow() : "Now"}
          </p>
        </div>
        {item.role === 'AGENCY_CLIENT' && (
          <p className={cn("text-xs italic font-sat font-normal", isActive && "text-white")}>
            {item.agencyInfo?.agencyName ? `${item.agencyInfo.agencyName}'s Surrogate` : "Agency's Surrogate Name"}
          </p>
        )}
        <p className={cn("text-xs font-medium truncate font-sat", isActive && "text-white")}>
          {item.lastMessage?.content || "Start a conversation"}
        </p>
      </div>
    </div>
  );
}
