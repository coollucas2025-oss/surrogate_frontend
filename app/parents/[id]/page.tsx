import SingleProfileArea from "@/components/pages/(profile)/parent/single-profile-area";
import { Metadata } from "next";
import NoIndex from "@/components/common/NoIndex";
import { fetchParentProfile } from "@/lib/profileDataFetcher";
import { generateParentMetadata, generateFallbackMetadata } from "@/lib/profileMetadata";

// Generate dynamic metadata for parent profiles
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  try {
    const resolvedParams = await params;
    const profileId = parseInt(resolvedParams.id, 10);

    // Validate profile ID
    if (isNaN(profileId) || profileId <= 0) {
      return generateFallbackMetadata('parent');
    }

    // Fetch parent profile data
    const profileData = await fetchParentProfile(profileId);

    if (!profileData) {
      return generateFallbackMetadata('parent');
    }

    // Generate metadata with profile data
    return generateParentMetadata(profileData);
  } catch (error) {
    console.error('Error generating parent profile metadata:', error);
    return generateFallbackMetadata('parent');
  }
}

export default async function ParentProfile({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const id = parseInt(resolvedParams.id, 10);

  return (
    <>
      <NoIndex />
      <SingleProfileArea profileId={id} />
    </>
  );
}
