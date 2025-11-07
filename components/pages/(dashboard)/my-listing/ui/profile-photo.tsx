"use client";

import { useCreateListing } from "@/api";
import ImageCropper from "@/components/common/image-cropper";
import Button from "@/components/ui/button";
import useModal from "@/hooks/state/useModal";
import useStep from "@/hooks/state/useStep";
import { useListingStore } from "@/hooks/useListing";
import { prepareListingFormData } from "@/utils/formDataHelpers";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { dataURLToFile } from "@/lib/utils";

export default function ProfilePhoto() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { setCreateListingOpen } = useModal();
  const { setListingStep } = useStep();
  const createListingMutation = useCreateListing();
  const listingStore = useListingStore();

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

      if (!profilePicture?.file) {
        toast.error("Missing profile picture.");
        setIsSubmitting(false);
        return;
      }

      const formData = prepareListingFormData(profilePicture.file);

      await createListingMutation.mutateAsync({ formData });

      listingStore.reset();
      setCreateListingOpen(false);
      setListingStep(0);

    } catch (error) {
      console.error("Error creating listing:", error);
      toast.error("Failed to create listing. Please try again.");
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
            Add a photo to put a face to the profile. This step helps create a personal connection.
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
                  rules={{
                    required: "Profile picture is required",
                  }}
                  render={({ field }) => (
                    <ImageCropper
                      initialImage={field.value?.dataUrl || ""}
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
              disabled={isSubmitting || createListingMutation.isPending}
              className="w-full"
              variant="danger"
              type="submit"
              aria-label="Create listing with profile photo"
            >
              {isSubmitting || createListingMutation.isPending ? "CREATING..." : "CREATE LISTING"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
