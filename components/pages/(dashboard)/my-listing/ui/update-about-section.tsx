"use client";

import Button from "@/components/ui/button";
import Textarea from "@/components/ui/textarea";
import useStep from "@/hooks/state/useStep";
import { useListingStore } from "@/hooks/useListing";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

export default function UpdateAboutSection() {
  const { setListingStep } = useStep();
  const { about, setAbout } = useListingStore();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm();

  // Populate fields with local storage data
  useEffect(() => {
    const fields = {
      about: about || "",
    };

    Object.entries(fields).forEach(([key, value]) => setValue(key, value));
  }, [setValue, about]);

  // Function to handle form submission
  const onSubmit = (data) => {
    setAbout(data.about);

    setListingStep(3);
  };

  return (
    <>
      <div className="space-y-6">
        <div className="space-y-2">
          <h5>About Section</h5>
          <p>
            Share a little more about the client in this optional section. A personal touch can make
            a difference!
          </p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-base md:text-lg font-medium">About</label>
              <Textarea
                variant="outline"
                className="w-full h-32 p-4"
                placeholder="Type your message..."
                {...register("about")}
              />
              {errors.about && <p className="text-sm text-red-500">{`${errors.about.message}`}</p>}
            </div>
            <div className="space-y-2">
              <Button 
              aria-label="ui-continue-to-next-step"
              className="w-full" variant="danger" type="submit">
                CONTINUE
              </Button>
              <Button
              aria-label="ui-back-to-previous-step"
                className="w-full"
                variant="danger-outline"
                type="button"
                onClick={() => setListingStep(1)}
              >
                BACK
              </Button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
