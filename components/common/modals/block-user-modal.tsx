"use client";
import Button from "@/components/ui/button";
import useModal from "@/hooks/state/useModal";
import { Dialog, DialogPanel } from "@headlessui/react";
import Image from "next/image";
import { useToggleBlockUser, useCheckIfBlocked, useBlockedUsers } from "@/api/blockReport";
import { useEffect, useState } from "react";
import { RiUserForbidLine, RiUserAddLine } from "react-icons/ri";

const BlockUserModal = () => {
  const { isBlockUserOpen, setBlockUserOpen, targetUserId } = useModal();
  const toggleBlockMutation = useToggleBlockUser();
  const { refetch: refetchBlockedUsers } = useBlockedUsers();

  const { data: blockStatus, refetch: refetchBlockStatus } = useCheckIfBlocked(
    targetUserId || 0,
    {
      enabled: isBlockUserOpen && !!targetUserId,
      staleTime: 0
    }
  );

  const [isUserBlocked, setIsUserBlocked] = useState(false);

  useEffect(() => {
    if (blockStatus) {
      setIsUserBlocked(blockStatus.blocked);
    }
  }, [blockStatus]);

  useEffect(() => {
    if (isBlockUserOpen && targetUserId) {
      refetchBlockStatus();
    }
  }, [isBlockUserOpen, targetUserId, refetchBlockStatus]);

  const handleBlockToggle = () => {
    if (!targetUserId) {
      return;
    }

    toggleBlockMutation.mutate(
      { blockUserId: targetUserId },
      {
        onSuccess: () => {
          // Close the modal
          setBlockUserOpen(false);
          // Refresh the blocked users list
          refetchBlockedUsers();
        }
      }
    );
  };

  return (
    <Dialog
      open={isBlockUserOpen}
      as="div"
      className=" focus:outline-none fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-1"
      onClose={() => setBlockUserOpen(false)}
    >
      <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <DialogPanel
            transition
            className="w-[465px] rounded-lg bg-white md:py-9 md:px-10 p-6 backdrop-blur-2xl duration-300 ease-out data-[closed]:transform-[scale(95%)] data-[closed]:opacity-0 space-y-6"
          >
            <div className="space-y-2">
              <div className="flex justify-center">
                {isUserBlocked ?
                  <RiUserAddLine size={28} className="text-green-500" /> :
                  <Image
                    height={48}
                    width={48}
                    src={"/images/icons/icon-36.svg"}
                    alt="block icon"
                    className="mx-auto text-center flex justify-center items-center"
                  />}
              </div>

              <h6 className="text-2xl font-sat text-center text-dark-teal">{isUserBlocked ? "Unblock this User?" : "Block this User?"}</h6>

              {isUserBlocked ? (
                <p className="text-base text-ui-gray-500 font-sat font-medium">
                  You are about to unblock this user. They will be able to:
                  <ul className="list-disc pl-4 mt-2 font-normal font-sat">
                    <li className="text-sm text-ui-gray-500">Message you again</li>
                    <li className="text-sm text-ui-gray-500">Find your profile in search results</li>
                    <li className="text-sm text-ui-gray-500">View your content and information</li>
                  </ul>
                </p>
              ) : (
                <>
                  <p className="text-sm text-ui-gray-500  font-normal font-sat">
                    You are going to block this user, here is what will happen:
                  </p>
                  <ul className="list-disc pl-4  font-normal font-sat">
                    <li className="text-sm text-ui-gray-500">They will not be able to message you</li>
                    <li className="text-sm text-ui-gray-500  font-normal font-sat">
                      They will not be able to find your profile
                    </li>
                    <li className="text-sm text-ui-gray-500  font-normal font-sat">
                      They will not appear in your search results
                    </li>
                    <li className="text-sm text-ui-gray-500  font-normal font-sat">
                      They will not be notified that you blocked them
                    </li>
                  </ul>
                </>
              )}

              <div className="flex gap-3 pt-6">
                <Button
                  onClick={() => setBlockUserOpen(false)}
                  className="w-full font-sat font-medium"
                  variant="danger-outline"
                  disabled={toggleBlockMutation.isPending}
                >
                  CANCEL
                </Button>
                <Button
                  onClick={handleBlockToggle}
                  className="w-full font-sat font-medium"
                  variant="danger"
                  disabled={toggleBlockMutation.isPending}
                >
                  {toggleBlockMutation.isPending
                    ? "Processing..."
                    : (isUserBlocked ? "UNBLOCK" : "BLOCK")
                  }
                </Button>
              </div>
            </div>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
};

export default BlockUserModal;
