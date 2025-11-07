"use client";

import Button from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";
import useProfileData from "@/hooks/state/useProfileData";
import { roleOptions } from "@/data/data";
import { useUpdateProfile } from "@/api";

export default function RoleForm() {
  const router = useRouter();
  const updateProfile = useUpdateProfile();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const profileData = useProfileData();

  const submit = async (role) => {
    try {
      setIsSubmitting(true);
      setError("");

      // Store the role in the profile data state
      profileData.setField("role", role.value);

      // Update the user's role with React Query
      await updateProfile.mutateAsync({ role });

      // Navigate to the next step in the registration process
      router.push("/register/steps");
    } catch (err) {
      console.error("Role selection error:", err);
      setError("Failed to update role. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="space-y-8">
        <div className="space-y-4 text-center">
          <h4 className="font-cab text-[#002D40] text-[28px] font-bold leading-[120%] md:text-[40px] max-w-[full]">
            Welcome to FindSurrogate
          </h4>
          <p className="font-sat font-normal text-base leading-[150%] text-[#002D40]">
            Are you here as a Intended Parent, a Surrogate, or an Agency?</p>
        </div>
        <div className="space-y-8 px-4 md:px-6 lg:px-10">
          <div className="flex flex-col gap-3 justify-center items-center">
            {/* role option start */}
            {roleOptions?.map((item) => (
              <Button
                className="font-sat font-medium md:max-w-[384px] w-full"
                onClick={() => submit(item.value)}
                key={item.value}
                variant="primary-outline"
                disabled={isSubmitting || updateProfile.isPending}
              >
                {isSubmitting && updateProfile.isPending ? "Processing..." : item.label}
              </Button>
            ))}
            {error && <p className="text-coral-red leading-[150%] font-sat font-normal text-sm">{error}</p>}
            <p className="text-coral-red leading-[150%] font-sat font-normal text-center text-base">
              Be aware that once you selected a role, you can&apos;t modify it later.
            </p>
            {/* role option end */}
          </div>
        </div>
      </div>
    </>
  );
}
