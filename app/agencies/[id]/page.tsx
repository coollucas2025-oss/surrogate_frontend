import SingleProfileArea from "@/components/pages/(profile)/agency/single-profile-area";
import { Metadata } from "next";
import NoIndex from "@/components/common/NoIndex";
import { fetchAgencyProfile } from "@/lib/profileDataFetcher";
import { generateAgencyMetadata, generateFallbackMetadata } from "@/lib/profileMetadata";

// Generate dynamic metadata for agency profiles
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  try {
    const resolvedParams = await params;
    const profileId = parseInt(resolvedParams.id, 10);

    // Validate profile ID
    if (isNaN(profileId) || profileId <= 0) {
      return generateFallbackMetadata('agency');
    }

    // Fetch agency profile data
    const profileData = await fetchAgencyProfile(profileId);

    if (!profileData) {
      return generateFallbackMetadata('agency');
    }

    // Generate metadata with profile data
    return generateAgencyMetadata(profileData);
  } catch (error) {
    console.error('Error generating agency profile metadata:', error);
    return generateFallbackMetadata('agency');
  }
}

export default async function AgencyProfile({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const id = parseInt(resolvedParams.id, 10);

  return (
    <>
      <NoIndex />
      <SingleProfileArea profileId={id} />
    </>
  );
}
