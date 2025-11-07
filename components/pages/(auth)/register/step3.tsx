"use client";
import { useEffect } from "react";
import Button from "@/components/ui/button";
import Radio from "@/components/ui/radio";
import { Controller, useForm } from "react-hook-form";
import useCompletePercent from "@/hooks/state/useCompletePercent";
import useProfileData from "@/hooks/state/useProfileData";

export default function Step3Form({ setStep }) {
  const { setPercent } = useCompletePercent();
  const profileData = useProfileData();

  useEffect(() => {
    setPercent(75);
  }, [setPercent]);

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      relationshipStatus: profileData.relationshipStatus,
      hasChildren: profileData.hasChildren,
      travelWillingness: profileData.travelWillingness,
    },
  });

  // submit
  const onSubmit = (data) => {
    profileData.setFields({
      relationshipStatus: data.relationshipStatus,
      hasChildren: data.hasChildren,
      travelWillingness: data.travelWillingness,
    });

    setStep(4);
  };

  return (
    <>
      <div className="space-y-8">
        <div className="space-y-2 text-center">
          <h4 className="font-cab text-[#002D40] text-[28px] font-bold leading-[120%] md:text-[40px] max-w-full">A Little More About You</h4>
          <p className="font-sat font-normal text-base leading-[150%] text-[#002D40]">We want to understand your story.</p>
        </div>
        <div className="space-y-8 px-4 md:px-6 lg:px-10">
          <div className="flex flex-col gap-2">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="space-y-6">
                {/* relationshipStatus */}
                <div className="space-y-2">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">Relationship status?</p>
                  <div className="flex flex-col sm:flex-row gap-4 flex-wrap">
                    <Controller
                      name="relationshipStatus"
                      control={control}
                      render={({ field }) => (
                        <div className="flex gap-4 flex-wrap">
                          <Radio
                            variant="outline"
                            className="font-sat rounded-md bg-transparent"
                            {...field}
                            value="SINGLE"
                            text="Single"
                            checked={field.value === "SINGLE"}
                            aria-label="Single relationship status"
                          />
                          <Radio
                            variant="outline"
                            className="font-sat rounded-md bg-transparent"
                            {...field}
                            value="MARRIED"
                            text="Married"
                            checked={field.value === "MARRIED"}
                            aria-label="Married relationship status"
                          />
                          <Radio
                            variant="outline"
                            className="font-sat rounded-md bg-transparent"
                            {...field}
                            value="IN_RELATIONSHIP"
                            text="In a reltionship"
                            checked={field.value === "IN_RELATIONSHIP"}
                            aria-label="In a relationship status"
                          />
                        </div>
                      )}
                      rules={{
                        required: "Relationship status is required",
                      }}
                    />
                  </div>
                  {errors.relationshipStatus && (
                    <p className="text-sm text-coral-red">{`${errors.relationshipStatus.message}`}</p>
                  )}
                </div>
                {/* hasChildren */}
                <div className="space-y-2">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">Do you have children?</p>
                  <div className="flex gap-3">
                    <Controller
                      name="hasChildren"
                      control={control}
                      render={({ field }) => (
                        <div className="flex gap-4">
                          <Radio
                            variant="outline"
                            className="font-sat rounded-md bg-transparent max-w-[89px] w-full"
                            {...field}
                            value={true}
                            text="Yes"
                            checked={field.value === true}
                            onChange={() => field.onChange(true)}
                            aria-label="Yes, I have children"
                          />
                          <Radio
                            variant="outline"
                            className="font-sat rounded-md bg-transparent max-w-[89px] w-full"
                            {...field}
                            value={false}
                            text="No"
                            checked={field.value === false}
                            onChange={() => field.onChange(false)}
                            aria-label="No, I do not have children"
                          />
                        </div>
                      )}
                      rules={{
                        validate: (value) =>
                          value === true || value === false || "Do you have children is required",
                      }}
                    />
                  </div>
                  {errors.hasChildren && (
                    <p className="text-sm text-coral-red">{`${errors.hasChildren.message}`}</p>
                  )}
                </div>
                {/* travelWillingness */}
                <div className="space-y-2">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">Willing to travel?</p>
                  <div className="flex gap-3">
                    <Controller
                      name="travelWillingness"
                      control={control}
                      render={({ field }) => (
                        <div className="flex gap-4">
                          <Radio
                            variant="outline"
                            className="font-sat rounded-md bg-transparent max-w-[89px] w-full"
                            {...field}
                            value={true}
                            text="Yes"
                            checked={field.value === true}
                            onChange={() => field.onChange(true)}
                            aria-label="Yes, I am willing to travel"
                          />
                          <Radio
                            variant="outline"
                            className="font-sat rounded-md bg-transparent max-w-[89px] w-full"
                            {...field}
                            value={false}
                            text="No"
                            checked={field.value === false}
                            onChange={() => field.onChange(false)}
                            aria-label="No, I am not willing to travel"
                          />
                        </div>
                      )}
                      rules={{
                        validate: (value) =>
                          value === true || value === false || "Willing to travel is required",
                      }}
                    />
                  </div>
                  {errors.travelWillingness && (
                    <p className="text-sm text-coral-red">{`${errors.travelWillingness.message}`}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Button variant="danger" className="w-full shadow-md font-sat font-medium" aria-label="Continue to next step">
                    CONTINUE
                  </Button>
                </div>
              </div>
            </form>
            {/* <p className="text-x text-center font-medium">
              We will never share your information with anyone else
            </p> */}
            {/* role option end */}
          </div>
        </div>
      </div>
    </>
  );
}
