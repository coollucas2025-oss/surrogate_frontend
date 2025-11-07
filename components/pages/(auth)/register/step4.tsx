"use client";

import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";

import Button from "@/components/ui/button";
import { apiClient } from "@/utils/api";
import useCompletePercent from "@/hooks/state/useCompletePercent";
import useProfileData from "@/hooks/state/useProfileData";
import { parentProfileSchema, surrogateProfileSchema, agencyProfileSchema } from "@/types";
import ImageCropper from "@/components/common/image-cropper";
import { useAuth } from "@/app/authProvider";

// Profile Live View component
function ProfileLiveView({
  onGetStarted,
  isLoaded,
}: {
  onGetStarted: () => Promise<void>;
  isLoaded: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-4 px-2 space-y-7 text-center">
      <div className="w-[100px] h-[100px] relative">
        <Image
          src="/images/celebration.svg"
          alt="Celebration"
          width={100}
          height={100}
          className="object-contain"
        />
      </div>

      <div className="space-y-4">
        <h2 className="font-cab text-[#002D40] text-[28px] font-bold leading-[120%] md:text-[40px] max-w-full">Your profile is live!</h2>
        <p className="font-sat font-normal text-base leading-[150%] text-[#002D40]">
          Explore, connect, and enjoy being part of something special.
        </p>
      </div>

      <Button
        onClick={onGetStarted}
        disabled={isLoaded}
        variant="danger"
        className="w-full shadow-md font-sat font-medium"
        aria-label="Get started with your profile"
      >
        {isLoaded ? "PLEASE WAIT..." : "GET STARTED"}
      </Button>
    </div>
  );
}

export default function ProfileForm({ role: role, about }: { role: string; about?: string }) {
  const { setPercent } = useCompletePercent();
  const { refreshUser } = useAuth();
  const profileData = useProfileData();
  const router = useRouter();
  const [isLoaded, setIsLoaded] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isProfileLive, setIsProfileLive] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!profileData.role) {
      profileData.setField("role", role);
    }

    setPercent(90);

    // Hide the completed bar for step 4
    const completedBarElement = document.querySelector('[data-testid="completed-bar"]');
    if (completedBarElement instanceof HTMLElement) {
      completedBarElement.style.display = "none";
    }
  }, [setPercent, role, profileData]);

  // Handle image upload completion
  const handleImageUploaded = (url: string | null) => {
    setIsUploading(false);
    if (url) {
      // console.log("Image upload successful, URL received:", url.substring(0, 50) + "...");
      setAvatarUrl(url);
      setUploadError(null);
    } else {
      console.error("Image upload failed, no URL received");
      setAvatarUrl(null);
      setUploadError("Failed to upload image. Please check browser console for details.");
    }
  };

  // Preview profile handler
  const previewProfileHandler = () => {
    if (!avatarUrl) {
      return toast.error("Please upload a photo to preview your profile");
    }
    setIsProfileLive(true);
  };

  // submit
  const getStartHandler = async (): Promise<void> => {
    if (!avatarUrl) {
      toast.error("Please upload a photo to get started");
      return;
    }

    try {
      setIsLoaded(true);

      // Force the role to match the current component's role prop
      profileData.setField("role", role);

      // Get the payload after setting the correct role
      const payload = profileData.getProfilePayload();
      payload.avatar = avatarUrl;

      // console.log("Payload before validation:", payload);
      // console.log("Current role:", role);

      let validatedData;
      switch (role) {
        case "PARENT":
          validatedData = parentProfileSchema.parse(payload);
          break;
        case "SURROGATE":
          validatedData = surrogateProfileSchema.parse(payload);
          break;
        case "AGENCY":
          validatedData = agencyProfileSchema.parse(payload);
          break;
        default:
          throw new Error("Invalid member type");
      }

      await apiClient.post("/users/me/profile", validatedData);

      profileData.reset();

      await refreshUser();

      router.push("/dashboard");
      return; // Explicitly return void
    } catch (error) {
      console.error("Error creating profile:", error);
      toast.error(error.response?.data?.message || "Failed to create profile");
    } finally {
      setIsLoaded(false);
    }
  };

  return (
    <>
      {isProfileLive ? (
        <ProfileLiveView onGetStarted={getStartHandler} isLoaded={isLoaded} />
      ) : (
        <div className="space-y-8">
          <div className="space-y-2 text-center">
            <h4 className="font-cab text-[#002D40] text-[28px] font-bold leading-[120%] md:text-[40px] max-w-full">{role === "AGENCY" ? "Upload Your Logo" : "Add a Profile Picture"}</h4>
            <p className="font-sat font-normal text-base leading-[150%] text-[#002D40]">
              {role === "AGENCY"
                ? "Make your agency stand out with a logo"
                : "A picture helps build trust and lets others get to know you better."}
            </p>
          </div>
          <div className="space-y-8 px-4 md:px-6 lg:px-10">
            <div className="flex flex-col gap-2">
              <div className="space-y-6">
                <div className="flex flex-col gap-2 justify-center items-center">
                  <ImageCropper
                    folder={`profiles/${role.toLowerCase()}`}
                    onImageUploaded={handleImageUploaded}
                    maxSize={2}
                    error={uploadError}
                    onUploadStarted={() => setIsUploading(true)}
                  />
                </div>
                <div className="flex justify-center">
                  <Button
                    disabled={isLoaded || !avatarUrl || isUploading}
                    onClick={previewProfileHandler}
                    variant="danger"
                    className="w-full shadow-md font-sat font-medium"
                    aria-label="Continue to preview profile"
                  >
                    {isLoaded ? "PLEASE WAIT..." : isUploading ? "UPLOADING..." : "CONTINUE"}
                  </Button>
                </div>
                {uploadError && (
                  <p className="text-center text-coral-red text-sm font-sat">{uploadError}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
