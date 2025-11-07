"use client";

import useModal from "@/hooks/state/useModal";
import useStep from "@/hooks/state/useStep";
import helper from "@/lib/helper";
import Image from "next/image";
import Link from "next/link";
import { useDeleteListing } from "@/api";
import { useListingStore } from "@/hooks/useListing";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { FaEdit } from "react-icons/fa";
import { RiDeleteBin6Line } from "react-icons/ri";
import { SURROGATE_MEMBER_TYPE } from "@/data/data";

export default function SurrogateMemberTab({ surrogateMembers }) {
  const { setUpdateListingOpen } = useModal();
  const { setListingStep } = useStep();
  const { setBasicInfo, setSurrogateDetails, setAbout, setId, setProfilePhoto } = useListingStore();
  const deleteListingMutation = useDeleteListing();

  // Delete handler
  const deleteHandler = async (id, agencyId) => {
    try {
      await deleteListingMutation.mutateAsync({
        type: "surrogates",
        id,
        agencyId
      });
    } catch (error) {
      console.error("Error deleting listing:", error);
    }
  };

  // check if there is no data
  if (surrogateMembers.length === 0) {
    return (
      <div className="flex items-center justify-start py-4 md:py-2 font-sat">
        <h6 className="font-sat font-normal text-coral-red text-lg">
          You haven’t added any profiles yet. Create your first profile now!
        </h6>
      </div>
    );
  }

  // check if there is data
  if (surrogateMembers.length > 0) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {surrogateMembers.map((item, i) => (
          <div key={i} className="rounded-xl overflow-hidden  drop-shadow-md bg-white hover:-translate-y-2 md:min-h-[377px] md:h-[377px] transition-all duration-500">
            <div className="h-[180px] sm:h-[258px] overflow-hidden relative bg-stone-100">
              <Image
                height={240}
                width={302}
                className="h-full w-full object-cover"
                src={item?.avatar || "/images/avatar.png"}
                alt="card-img"
                priority
              />

              <Menu as={"div"} className="absolute top-[18px] right-[18px] space-y-[4px] z-10">
                <MenuButton>
                  <div className="h-8 w-8 bg-white rounded-md flex items-center justify-center shadow-lg">
                    <Image height={24} width={24} src="/images/icons/icon-34.svg" alt="icon" />
                  </div>
                </MenuButton>

                <MenuItems
                  transition
                  anchor="bottom end"
                  className="w-52 origin-top-right rounded-md bg-white p-1 text-lg text-dark-teal transition duration-100 ease-out [--anchor-gap:var(--spacing-1)] focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0 z-20 mt-2"
                >
                  <MenuItem>
                    <button
                      onClick={() => {
                        setUpdateListingOpen(true);
                        setListingStep(0);
                        setId(item.id);
                        setBasicInfo({
                          firstName: item.firstName,
                          lastName: item.lastName,
                          memberType: SURROGATE_MEMBER_TYPE,
                          country: item.country,
                          state: item.state,
                        });
                        setSurrogateDetails({
                          surrogacyType: item.surrogacyType,
                          intendedParentsLocation: item.intendedParentsLocation,
                          whenPlan: item.whenPlan,
                          isFirstSurrogacy: item.isFirstSurrogacy,
                          relationshipStatus: item.relationshipStatus,
                          hasChildren: item.hasChildren,
                          travelWillingness: item.travelWillingness,
                          dateOfBirth: item.dateOfBirth,
                          height: item.height,
                          weight: item.weight,
                          helpWillingness: item.helpWillingness,
                        });
                        setAbout(item.about);
                        setProfilePhoto(item.avatar);
                      }}
                      className="group flex w-full items-center font-sat gap-2 rounded-lg py-2 px-3 hover:bg-coral-red hover:text-white transition-all duration-300"
                      aria-label="Edit surrogate member profile"
                    >
                      <FaEdit /> Edit
                    </button>
                  </MenuItem>
                  <MenuItem>
                    <button
                      onClick={() => deleteHandler(item.id, item.agencyId)}
                      disabled={deleteListingMutation.isPending}
                      className="group flex w-full items-center gap-2 font-sat rounded-lg py-2 px-3 hover:bg-coral-red hover:text-white transition-all duration-300"
                      aria-label="Delete surrogate member profile"
                    >
                      <RiDeleteBin6Line /> {deleteListingMutation.isPending ? "Deleting..." : "Delete"}
                    </button>
                  </MenuItem>
                </MenuItems>
              </Menu>
            </div>
            <div className="pt-[10px] px-[10px] pb-6 space-y-5">
              <div className="space-y-1">
                <Link href={`/surrogates/${item.id}`}>
                  <h6 className="text-lg md:text-xl font-bold text-[#002D40] break-words whitespace-normal font-sat leading-[150%]" >
                    {item?.firstName || "N/A"} {item?.lastName || "N/A"}
                  </h6>
                </Link>
                <p className="text-sm text-[#215B62] font-normal font-sat leading-[150%]">
                  {helper.getSurrogacyTypeLabel(item.surrogacyType)}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Image
                  height={16}
                  width={16}
                  src="/images/icons/iocation-marker-outline.svg"
                  alt="icon"
                />
                <p className="text-xs md:text-sm text-[#215B62] font-normal font-sat leading-[150%]">
                  {item?.country || "N /A"}, {item?.state || "N/A"}
                </p>
              </div>
            </div>
          </div>
        ))
        }
      </div >
    );
  }
}
