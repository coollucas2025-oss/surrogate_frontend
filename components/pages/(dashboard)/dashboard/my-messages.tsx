"use client";

import Image from "next/image";
import { useReactQueryGetPartners } from "@/api/chat";
import { useRouter } from "next/navigation";
import useChat from "@/hooks/state/useChat";

export default function MyMessages() {
  const { partners, partnersLoading, partnersError, partnersEmpty } = useReactQueryGetPartners();
  const router = useRouter();
  const { setWithUser } = useChat();

  if (partnersLoading) {
    return <div className="text-center py-10">Loading...</div>;
  }

  if (partnersError) {
    return <div className="text-center py-10 text-coral-red">Error loading messages</div>;
  }

  if (partnersEmpty || partners.length === 0) {
    return <></>;
  }

  const handleSendMessage = (item) => {
    if (!item?.id) return;
    setWithUser({
      id: item.id,
      name: item.name,
      photo: item.photo,
      role: item.role,
    });
    router.push("/dashboard/messages");
  };

  return (
    <div className="py-4 px-4 md:py-8 md:px-8">
      <div className="space-y-3">
        <div className="space-y-2">
          <h6 className="text-xl text-[#002D40] font-sat font-bold leading-[150%]">My Messages</h6>
          <p className="text-lg font-sat font-normal text-[#002D40]">Recent conversations</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {partners.slice(0, 2).map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between py-3 px-0 border-b border-b-dark-gray flex-wrap gap-4 md:gap-2"
            >
              <div className="flex items-center gap-[10px]">
                <div className="h-11 w-11 rounded-full bg-stone-100 relative">
                  <Image src={item.photo || "/images/avatar.png"} alt="profile" width={44} height={44} className="image-fill-cover  rounded-full" />
                </div>
                <h6 className="text-lg font-sat font-medium text-[#002D40]">{item.name}</h6>
              </div>
              <button
                type="button"
                onClick={() => handleSendMessage(item)}
                className="!leading-[26px] px-6 h-[42px] font-medium w-full md:w-auto text-base border border-coral-red text-coral-red rounded-[6px] hover:bg-coral-red hover:text-white "
                aria-label="View message with user"
              >
                View Message
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
