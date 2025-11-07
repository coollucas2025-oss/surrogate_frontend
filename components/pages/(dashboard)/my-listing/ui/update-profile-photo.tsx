"use client";

import ImageCropper from "@/components/common/image-cropper";
import Button from "@/components/ui/button";
import useModal from "@/hooks/state/useModal";
import useStep from "@/hooks/state/useStep";
import { useUpdateListing } from "@/api";
import { useListingStore } from "@/hooks/useListing";
import { prepareListingFormData } from "@/utils/formDataHelpers";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { SURROGATE_MEMBER_TYPE } from "@/data/data";
import { PARENT_MEMBER_TYPE } from "@/data/data";
import { dataURLToFile } from "@/lib/utils";

export default function UpdateProfilePhoto() {
  const { setUpdateListingOpen } = useModal();
  const { setListingStep } = useStep();
  const updateListingMutation = useUpdateListing();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const listingStore = useListingStore();
  const [initialImage, setInitialImage] = useState(listingStore.profilePhoto || "");

  const {
    control,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true);

      const { profilePicture } = data;

      // Check if there's either a new file uploaded or an existing profile picture
      if (!profilePicture?.file && !initialImage) {
        toast.error("Missing profile picture.");
        setIsSubmitting(false);
        return;
      }

      // If there's a new file, use it; otherwise, create FormData without a new file
      let formData;
      if (profilePicture?.file) {
        formData = prepareListingFormData(profilePicture.file);
      } else {
        // No new file uploaded, but we have an existing profile picture
        // Create FormData with existing listing data but no new file
        formData = prepareListingFormData(null);
      }

      await updateListingMutation.mutateAsync({
        formData,
        id: listingStore.id,
        type: listingStore.memberType === PARENT_MEMBER_TYPE ? PARENT_MEMBER_TYPE : SURROGATE_MEMBER_TYPE
      });

      // Reset the listing store state
      listingStore.reset();

      // Reset the step and close the modal
      setListingStep(0);
      setUpdateListingOpen(false);
    } catch (error) {
      console.error("Error updating listing:", error);
      // toast.error("Failed to update listing. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="space-y-6">
        <div className="space-y-2">
          <h5>Profile Photo</h5>
          <p>
            Update your profile photo. This step helps create a personal connection.
          </p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
              <div className="space-y-2">
                <label className="text-base md:text-lg font-medium">Profile Photo</label>

                <Controller
                  name="profilePicture"
                  control={control}
                  defaultValue={initialImage ? { dataUrl: initialImage } : undefined}
                  rules={{
                    required: !initialImage ? "Profile picture is required" : false,
                  }}
                  render={({ field }) => (
                    <ImageCropper
                      initialImage={field.value?.dataUrl || initialImage || ""}
                      folder="uploads"
                      onImageUploaded={(imageData) => {
                        if (!imageData) return;

                        try {
                          if (typeof imageData === 'string' && imageData.startsWith('data:image/')) {
                            const file = dataURLToFile(imageData, "profile.png");

                            field.onChange({
                              dataUrl: imageData,
                              file: file
                            });

                            trigger("profilePicture");
                          } else {
                            throw new Error("Received invalid image format");
                          }
                        } catch (error) {
                          console.error("Error processing image:", error);
                          toast.error("Error processing image. Please try again with a different image.");
                        }
                      }}
                      error={errors.profilePicture ? String(errors.profilePicture.message) : undefined}
                      shape="square"
                      dropzoneText="Drop your profile photo here"
                      buttonText="SAVE PHOTO"
                    />
                  )}
                />
              </div>
            </div>
            <Button
              disabled={isSubmitting || updateListingMutation.isPending}
              className="w-full"
              variant="danger"
              type="submit"
            >
              {isSubmitting || updateListingMutation.isPending ? "UPDATING..." : "UPDATE LISTING"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
