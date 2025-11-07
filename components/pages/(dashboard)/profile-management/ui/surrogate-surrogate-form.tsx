"use client";

import { useForm, Controller } from "react-hook-form";
import Select, { components } from "react-select";
import { FaGlobeAmericas } from "react-icons/fa";
import { useEffect } from "react";
import { toast } from "sonner";
import Button from "@/components/ui/button";
import CountryFlag from "@/components/common/country-flag";
import { cn, reactSelectStyle } from "@/lib/utils";
import {
  helpWillingnessMap,
  helpWillingnessOption,
  howMuchContactMap,
  howMuchContactOptions,
  surrogacyTypeOption,
  usCanadaWorldwideOptions,
  whenPlanMap,
  whenPlanOption,
  whetherOption
} from "@/data/data";
import { useAuth } from "@/app/authProvider";
import { useUpdateProfile } from "@/api";

export default function SurrogateSurrogateForm() {
  const { user } = useAuth();
  const updateProfileMutation = useUpdateProfile();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    if (user) {
      const surrogacyType = surrogacyTypeOption.find(
        (item) => item.value === user.surrogacyType
      );

      const intendedParentsLocation = usCanadaWorldwideOptions.find(
        (item) => item.value === user.intendedParentsLocation
      );

      const fields = {
        surrogacyType: surrogacyType || "",
        intendedParentsLocation: intendedParentsLocation
          ? {
            value: intendedParentsLocation?.value,
            label: intendedParentsLocation?.label,
            isoCode: intendedParentsLocation?.isoCode,
          }
          : "",
        helpWillingness: user.helpWillingness
          ? {
            value: user.helpWillingness,
            label: helpWillingnessMap[user.helpWillingness],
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
        whenPlan:
          user.whenPlan !== null
            ? {
              value: user.whenPlan,
              label: whenPlanMap[user.whenPlan],
            }
            : "",
        carryingMultiples:
          user.carryingMultiples !== null
            ? {
              value: user.carryingMultiples,
              label: user.carryingMultiples ? "Yes" : "No",
            }
            : "",
        hasSupportSystem:
          user.hasSupportSystem !== null
            ? {
              value: user.hasSupportSystem,
              label: user.hasSupportSystem ? "Yes" : "No",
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
    }
  }, [user, setValue]);

  const onSubmit = async (data) => {
    try {
      const profileData = {
        surrogacyType: data.surrogacyType.value,
        intendedParentsLocation: data.intendedParentsLocation.value,
        helpWillingness: data.helpWillingness.value,
        isFirstSurrogacy: data.isFirstSurrogacy.value,
        isAgencyInvolved: data.isAgencyInvolved.value,
        whenPlan: data.whenPlan.value,
        carryingMultiples: data.carryingMultiples.value,
        hasSupportSystem: data.hasSupportSystem.value,
        howMuchContact: data.howMuchContact.value,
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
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
                      classNames={{
                        control: (state) =>
                          cn(
                            state,

                            errors.surrogacyType && "!border-red-500"
                          ),
                      }}
                    />
                  )}
                />
                {errors.surrogacyType && (
                  <p className="text-sm text-coral-red font-sat">{`${errors.surrogacyType.message}`}</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">
                  Preferred Intended Parent Location
                </label>
                <Controller
                  name="intendedParentsLocation"
                  control={control}
                  rules={{
                    required: "Preferred location is required",
                  }}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={usCanadaWorldwideOptions}
                      styles={reactSelectStyle}
                      placeholder="Select one..."
                      classNames={{
                        control: (state) =>
                          cn(
                            state,

                            errors.country && "!border-red-500"
                          ),
                      }}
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
                {errors.intendedParentsLocation && (
                  <p className="text-sm text-coral-red font-sat">{`${errors.intendedParentsLocation.message}`}</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">I am willing to help</label>
                <Controller
                  name="helpWillingness"
                  control={control}
                  rules={{
                    required: "Willing to help is required",
                  }}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={helpWillingnessOption}
                      styles={reactSelectStyle}
                      placeholder="Select one..."
                      classNames={{
                        control: (state) =>
                          cn(
                            state,

                            errors.willingToHelp && "!border-red-500"
                          ),
                      }}
                    />
                  )}
                />

                {errors.willingToHelp && (
                  <p className="text-sm text-coral-red font-sat">{`${errors.willingToHelp.message}`}</p>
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
                      classNames={{
                        control: (state) =>
                          cn(
                            state,

                            errors.isFirstSurrogacy && "!border-red-500"
                          ),
                      }}
                    />
                  )}
                />
                {errors.isFirstSurrogacy && (
                  <p className="text-sm text-coral-red font-sat">{`${errors.isFirstSurrogacy.message}`}</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                      classNames={{
                        control: (state) =>
                          cn(
                            state,

                            errors.workingAgency && "!border-red-500"
                          ),
                      }}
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
                  rules={{
                    required: "Plan Do You Want Journey is required",
                  }}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={whenPlanOption}
                      styles={reactSelectStyle}
                      placeholder="Select one..."
                      classNames={{
                        control: (state) =>
                          cn(
                            state,

                            errors.whenPlanDoYouWantJourney && "!border-red-500"
                          ),
                      }}
                    />
                  )}
                />

                {errors.whenPlan && (
                  <p className="text-sm text-coral-red font-sat">{`${errors.whenPlan.message}`}</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">
                  Are you open to carrying twins or multiples?
                </label>
                <Controller
                  name="carryingMultiples"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={whetherOption}
                      styles={reactSelectStyle}
                      placeholder="Select one..."
                      classNames={{
                        control: (state) =>
                          cn(
                            state,

                            errors.carryingMultiples && "!border-red-500"
                          ),
                      }}
                    />
                  )}
                />
                {errors.carryingMultiples && (
                  <p className="text-sm text-coral-red font-sat">{`${errors.carryingMultiples.message}`}</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">
                  Do you have a good support system?
                </label>
                <Controller
                  name="hasSupportSystem"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={whetherOption}
                      styles={reactSelectStyle}
                      placeholder="Select one..."
                      classNames={{
                        control: (state) =>
                          cn(
                            state,

                            errors.hasSupportSystem && "!border-red-500"
                          ),
                      }}
                    />
                  )}
                />

                {errors.hasSupportSystem && (
                  <p className="text-sm text-coral-red font-sat">{`${errors.hasSupportSystem.message}`}</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">
                  How much contact do you want with with the parents?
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
                      classNames={{
                        control: (state) =>
                          cn(
                            state,

                            errors.howMuchContact && "!border-red-500"
                          ),
                      }}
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
              className="font-medium font-sat flex justify-center items-center md:items-center w-full md:w-auto"
            >
              {isSubmitting || updateProfileMutation.isPending ? "SAVING..." : " SAVE CHANGES"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
