"use client";

import { toast } from "sonner";
import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { FaGlobeAmericas } from "react-icons/fa";
import Select, { components } from "react-select";
import Button from "@/components/ui/button";
import CountryFlag from "@/components/common/country-flag";
import { reactSelectStyle } from "@/lib/utils";
import {
  howMuchContactMap,
  howMuchContactOptions,
  journeyTypeMap,
  journeyTypeOption,
  surrogacyTypeOption,
  usCanadaCountryOptions,
  whenPlanMap,
  whenPlanOption,
  whetherOption
} from "@/data/data";
import { useAuth } from "@/app/authProvider";
import { useUpdateProfile } from "@/api";

export default function ParentSurrogateForm() {
  const { user } = useAuth();
  const updateProfileMutation = useUpdateProfile();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm();

  // set default values
  useEffect(() => {
    if (!user) return;

    const surrogacyType = surrogacyTypeOption.find(
      (item) => item.value === user.surrogacyType
    );

    const surrogateLocation = usCanadaCountryOptions.find(
      (item) => item.value === user.surrogateLocation
    );

    const fields = {
      surrogacyType,
      surrogateLocation: surrogateLocation
        ? {
          value: surrogateLocation?.value,
          label: surrogateLocation?.label,
          isoCode: surrogateLocation?.isoCode,
        }
        : "",
      hasFrozenEmbryos:
        user.hasFrozenEmbryos !== null
          ? {
            value: user.hasFrozenEmbryos,
            label: user.hasFrozenEmbryos ? "Yes" : "No",
          }
          : "",
      isFirstSurrogacy:
        user.isFirstSurrogacy !== null
          ? {
            value: user.isFirstSurrogacy,
            label: user.isFirstSurrogacy ? "Yes" : "No",
          }
          : "",
      isAgencyInvolved:
        user.isAgencyInvolved !== null
          ? {
            value: user.isAgencyInvolved,
            label: user.isAgencyInvolved ? "Yes" : "No",
          }
          : "",
      whenPlan: user.whenPlan
        ? {
          value: user.whenPlan,
          label: whenPlanMap[user.whenPlan],
        }
        : "",
      journeyType: user.journeyType
        ? {
          value: user.journeyType,
          label: journeyTypeMap[user.journeyType],
        }
        : "",
      howMuchContact: user.howMuchContact
        ? {
          value: user.howMuchContact,
          label: howMuchContactMap[user.howMuchContact],
        }
        : "",
    };

    Object.entries(fields).forEach(([key, value]) => setValue(key, value));
  }, [user, setValue]);

  // Handle form submission
  const onSubmit = async (data) => {
    try {
      const profileData = {
        surrogacyType: data.surrogacyType.value,
        surrogateLocation: data.surrogateLocation.value,
        hasFrozenEmbryos: data.hasFrozenEmbryos.value,
        isFirstSurrogacy: data.isFirstSurrogacy.value,
        isAgencyInvolved: data.isAgencyInvolved.value,
        whenPlan: data.whenPlan?.value,
        journeyType: data.journeyType?.value,
        howMuchContact: data.howMuchContact?.value,
      };

      await updateProfileMutation.mutateAsync(profileData);
    } catch (error) {
      console.error(error);
      toast.error("Failed to update profile");
    }
  };

  return (
    <>
      <div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5" >
              <div className="space-y-2">
                <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Type of Surrogacy</label>
                <Controller
                  name="surrogacyType"
                  control={control}
                  rules={{
                    required: "Surrogacy Type is required",
                  }}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={surrogacyTypeOption}
                      styles={reactSelectStyle}
                      placeholder="Select one..."
                    />
                  )}
                />
                {errors.surrogacyType && (
                  <p className="text-sm text-coral-red font-sat">{`${errors.surrogacyType.message}`}</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">
                  Preferred Surrogate Location
                </label>
                <Controller
                  name="surrogateLocation"
                  control={control}
                  rules={{
                    required: "Surrogate Location is required",
                  }}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={usCanadaCountryOptions}
                      styles={reactSelectStyle}
                      placeholder="Select one..."
                      components={{
                        Option: ({ data, ...props }) => (
                          <components.Option {...props} data={data}>
                            <div className="flex items-center gap-2">
                              {data.value === "Worldwide" ? (
                                <FaGlobeAmericas size={20} />
                              ) : (
                                <CountryFlag countryCode={data.isoCode} />
                              )}
                              <span>{data.label}</span>
                            </div>
                          </components.Option>
                        ),
                        SingleValue: ({ data, ...props }) => (
                          <components.SingleValue {...props} data={data}>
                            <div className="flex items-center gap-2">
                              {data.value === "Worldwide" ? (
                                <FaGlobeAmericas size={20} />
                              ) : (
                                <CountryFlag countryCode={data.isoCode} />
                              )}
                              <span>{data.label}</span>
                            </div>
                          </components.SingleValue>
                        ),
                      }}
                    />
                  )}
                />
                {errors.surrogateLocation && (
                  <p className="text-sm text-coral-red font-sat">{`${errors.surrogateLocation.message}`}</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">
                  Do you have frozen embryos?
                </label>
                <Controller
                  name="hasFrozenEmbryos"
                  control={control}
                  rules={{
                    required: "Willing to help is required",
                  }}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={whetherOption}
                      styles={reactSelectStyle}
                      placeholder="Select one..."
                    />
                  )}
                />

                {errors.hasFrozenEmbryos && (
                  <p className="text-sm text-coral-red font-sat">{`${errors.hasFrozenEmbryos.message}`}</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">
                  Is this your first surrogacy journey?
                </label>
                <Controller
                  name="isFirstSurrogacy"
                  control={control}
                  rules={{
                    required: "First surrogacy is required",
                  }}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={whetherOption}
                      styles={reactSelectStyle}
                      placeholder="Select one..."
                    />
                  )}
                />
                {errors.isFirstSurrogacy && (
                  <p className="text-sm text-coral-red font-sat">{`${errors.isFirstSurrogacy.message}`}</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">
                  Are you working with an agency?
                </label>
                <Controller
                  name="isAgencyInvolved"
                  control={control}
                  rules={{
                    required: "Working agency is required",
                  }}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={whetherOption}
                      styles={reactSelectStyle}
                      placeholder="Select one..."
                    />
                  )}
                />
                {errors.isAgencyInvolved && (
                  <p className="text-sm text-coral-red font-sat">{`${errors.isAgencyInvolved.message}`}</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">
                  When do you plan to start your journey?
                </label>
                <Controller
                  name="whenPlan"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={whenPlanOption}
                      styles={reactSelectStyle}
                      placeholder="Select one..."
                    />
                  )}
                />

                {errors.whenPlan && (
                  <p className="text-sm text-coral-red font-sat">{`${errors.whenPlan.message}`}</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">
                  Is this your first child or a sibling journey?
                </label>
                <Controller
                  name="journeyType"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={journeyTypeOption}
                      styles={reactSelectStyle}
                      placeholder="Select one..."
                    />
                  )}
                />
                {errors.journeyType && (
                  <p className="text-sm text-coral-red font-sat">{`${errors.journeyType.message}`}</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">
                  How much contact do you want with surrogate?
                </label>
                <Controller
                  name="howMuchContact"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={howMuchContactOptions}
                      styles={reactSelectStyle}
                      placeholder="Select one..."
                    />
                  )}
                />

                {errors.howMuchContact && (
                  <p className="text-sm text-coral-red font-sat">{`${errors.howMuchContact.message}`}</p>
                )}
              </div>
            </div>
            <Button
              disabled={isSubmitting || updateProfileMutation.isPending}
              variant="danger"
              type="submit"
              className=" font-sat font-medium flex justify-center items-center md:items-center w-full md:w-auto"
            >
              {isSubmitting || updateProfileMutation.isPending ? "SAVING..." : "SAVE CHANGES"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
