"use client";

import Loading from "@/app/loading";
import CreateListingModal from "@/components/common/modals/create-listing-modal";
import UpdateListingModal from "@/components/common/modals/update-listing-modal";
import Button from "@/components/ui/button";
import PageLink from "@/components/ui/page-link";
import helper from "@/lib/helper";
import { useGetMyAgencyMembers } from "@/api";
import useModal from "@/hooks/state/useModal";
import { useListingStore } from "@/hooks/useListing";
import useStep from "@/hooks/state/useStep";
import { useRouter } from "next/navigation";

export default function MyListingTable() {
  const { setCreateListingOpen, setUpdateListingOpen } = useModal();
  const { data, isLoading, error } = useGetMyAgencyMembers();
  const { setListingStep } = useStep();
  const { setBasicInfo, setParentDetails, setSurrogateDetails, setAbout, setId } = useListingStore();
  const router = useRouter();

  const handleEdit = (listing) => {
    setBasicInfo({
      firstName: listing.firstName,
      lastName: listing.lastName,
      memberType: listing.role.toUpperCase(),
      country: listing.country,
      state: listing.state,
    });
    setAbout(listing.about);
    listing.role.toUpperCase() === "PARENT" ? setParentDetails({
      surrogacyType: listing.surrogacyType,
      surrogateLocation: listing.surrogateLocation,
      whenPlan: listing.whenPlan,
      isFirstSurrogacy: listing.isFirstSurrogacy,
      hasFrozenEmbryos: listing.hasFrozenEmbryos,
      relationshipStatus: listing.relationshipStatus,
      hasChildren: listing.hasChildren,
      travelWillingness: listing.travelWillingness,
    }) : setSurrogateDetails({
      surrogacyType: listing.surrogacyType,
      intendedParentsLocation: listing.intendedParentsLocation,
      whenPlan: listing.whenPlan,
      isFirstSurrogacy: listing.isFirstSurrogacy,
      relationshipStatus: listing.relationshipStatus,
      hasChildren: listing.hasChildren,
      travelWillingness: listing.travelWillingness,
      dateOfBirth: listing.dateOfBirth,
      height: listing.height,
      weight: listing.weight,
      helpWillingness: listing.helpWillingness,
    });


    setId(listing.id);
    setListingStep(0);
    setUpdateListingOpen(true);
  }

  if (isLoading) {
    return (
      <div className="md:p-10 py-10">
        <Loading />
      </div>
    );
  }

  if (error) {
    return (
      <div className="md:p-10 py-10">
        <p className="text-ui-gray-300">Failed to fetch listings. Please try again.</p>
      </div>
    );
  }

  return (
    <>
      <div className="py-4 px-4 md:py-4 md:px-8">
        <div className="flex flex-col md:flex-row gap-5 justify-between items-center">
          <div>
            <h6 className="text-xl text-[#002D40] font-sat font-bold leading-[150%]">My Listings</h6>
            <p className="text-lg font-sat font-normal text-[#002D40] mt-2">
              Here&apos;s a summary of the profiles you&apos;ve created for your clients.
            </p>
          </div>
          <div className="flex flex-col md:flex-row gap-2 md:gap-4 flex-shrink-0 w-full md:w-auto">
            <PageLink href="/dashboard/my-listing" variant="danger-outline" className="font-sat font-medium border-[1px] border-solid border-coral-red">
              VIEW ALL
            </PageLink>
            <Button
              onClick={() => setCreateListingOpen(true)}
              variant="danger"
              className="bg-coral-red text-white font-sat font-medium hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-opacity-75 py-2 px-4 rounded-md  transition duration-150 ease-in-out"
              aria-label="Add a new profile"
            >
              ADD NEW PROFILE
            </Button>
          </div>
        </div>

        {/* Listing Table */}
        {data?.length === 0 ? (
          <p className="text-ui-gray-400 font-medium font-sat pt-8 text-lg text-center">
            No listings found. Create a new profile to get started.
          </p>
        ) : (
          <>
            {/* for desktop start */}
            <div className="hidden md:block">
              <table className="w-full border-collapse border border-ui-gray-200 mt-8 mb-0">
                <thead>
                  <tr className="border-b border-b-gray-200 w-full">
                    <th className="py-4 px-6 font-bold text-left text-[#002D40] font-sat">Name</th>
                    <th className="py-4 px-6 font-bold text-left text-[#002D40] font-sat">Country</th>
                    <th className="py-4 px-6 font-bold text-left text-[#002D40] font-sat">Profile Type</th>
                    <th className="py-4 px-6 font-bold text-left text-[#002D40] font-sat"></th>
                  </tr>
                </thead>
                <tbody className="w-full">
                  {data?.slice(0, 6).map((listing, i) => (
                    <tr key={i} className="border-b border-b-gray-200">
                      <td className="py-4 px-6 font-medium text-[#002D40] font-sat">
                        {listing.firstName} {listing.lastName}
                      </td>
                      <td className="py-4 px-6 font-medium text-[#002D40] font-sat">{listing.country}</td>
                      <td className="py-4 px-6 font-medium capitalize text-[#002D40] font-sat">
                        {helper.getNameByRole(listing.role)}
                      </td>
                      <td className="py-4 px-6 font-medium flex items-center gap-3">
                        <button
                          onClick={() => router.push(`/${listing.role === "PARENT" ? "parents" : "surrogates"}/${listing.id}`)}
                          className="text-coral-red font-medium font-sat hover:text-coral-red-dark"
                          aria-label="View profile"
                        >
                          View
                        </button>
                        <span className="text-dark-gray font-sat">|</span>
                        <button
                          onClick={() => handleEdit(listing)}
                          className="text-coral-red font-medium font-sat hover:text-coral-red-dark"
                          aria-label="Edit profile"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* for desktop end */}

            {/* for mobile start */}
            <table className="w-full mt-2 md:hidden border-separate border-spacing-y-2">
              <tbody>
                {data?.slice(0, 6).map((listing, i) => (
                  <tr key={i}>
                    <td className="border border-dark-gray">
                      <table className="w-full">
                        <tbody>
                          {[
                            {
                              label: "Name",
                              value: `${listing.firstName} ${listing.lastName}`,
                            },
                            { label: "Country", value: listing.country },
                            {
                              label: "Profile Type",
                              value: helper.getNameByRole(listing.role),
                            },
                          ].map(({ label, value }) => (
                            <tr key={label} className="border-b border-b-dark-gray">
                              <td className="px-6 py-3 font-bold text-left text-[#002D40] font-sat" width="50%">
                                {label}
                              </td>
                              <td className="px-6 py-3 font-medium text-[#002D40] font-sat whitespace-pre" width="50%">
                                {value}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <div className="flex flex-col gap-2 p-4">
                        <Button
                          className="w-full text-coral-red font-medium font-sat"
                          onClick={() => router.push(`/${listing.role === "PARENT" ? "parents" : "surrogates"}/${listing.id}`)}
                          variant="danger-outline"
                          aria-label="View profile"
                        >
                          View
                        </Button>
                        <Button
                          className="w-full text-coral-red font-medium font-sat"
                          onClick={() => handleEdit(listing)}
                          variant="danger-outline"
                          aria-label="Edit profile"
                        >
                          Edit
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* for mobile end */}
          </>
        )}
      </div>

      {/* listing modals */}
      <CreateListingModal />
      <UpdateListingModal />
    </>
  );
}
