import SingleProfileArea from "@/components/pages/(profile)/surrogate/single-profile-area";
import { Metadata } from "next";
import NoIndex from "@/components/common/NoIndex";
import { fetchSurrogateProfile } from "@/lib/profileDataFetcher";
import { generateSurrogateMetadata, generateFallbackMetadata } from "@/lib/profileMetadata";

// Generate dynamic metadata for surrogate profiles
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  try {
    const resolvedParams = await params;
    const profileId = parseInt(resolvedParams.id, 10);

    // Validate profile ID
    if (isNaN(profileId) || profileId <= 0) {
      return generateFallbackMetadata('surrogate');
    }

    // Fetch surrogate profile data
    const profileData = await fetchSurrogateProfile(profileId);

    if (!profileData) {
      return generateFallbackMetadata('surrogate');
    }

    // Generate metadata with profile data
    return generateSurrogateMetadata(profileData);
  } catch (error) {
    console.error('Error generating surrogate profile metadata:', error);
    return generateFallbackMetadata('surrogate');
  }
}

export default async function SurrogateProfile({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const id = parseInt(resolvedParams.id, 10);

  return (
    <>
      <NoIndex />
      <SingleProfileArea profileId={id} />
    </>
  );
}
