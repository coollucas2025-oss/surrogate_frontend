"use client";

import moment from "moment";
import { useEffect } from "react";
import { FaGlobeAmericas } from "react-icons/fa";
import { useForm, Controller } from "react-hook-form";
import Select, { components } from "react-select";
import Button from "@/components/ui/button";
import CountryFlag from "@/components/common/country-flag";
import { reactSelectStyle } from "@/lib/utils";
import { allCountryOptions, heightMap, heightOptions, surrogacyTypeMap, surrogacyTypeOption, usCanadaCountryOptions, weightMap, weightOptions, whenPlanMap } from "@/data/data";
import useStep from "@/hooks/state/useStep";
import Radio from "@/components/ui/radio";
import Input from "@/components/ui/input";
import { useListingStore } from "@/hooks/useListing";

export default function UpdateSurrogateDetailInfo() {
  const { setListingStep } = useStep();
  const listingStore = useListingStore();

  const {
    control,
    handleSubmit,
    setValue,
    register,
    formState: { errors },
  } = useForm();

  // Populate fields with local storage data
  useEffect(() => {
    const countries = allCountryOptions.filter(
      (country) => country.value === listingStore.intendedParentsLocation
    );

    const dateOfBirth = moment(listingStore.dateOfBirth).format("YYYY-MM-DD");

    const fields = {
      surrogacyType: listingStore.surrogacyType
        ? {
          value: listingStore.surrogacyType,
          label: surrogacyTypeMap[listingStore.surrogacyType],
        }
        : null,
      intendedParentsLocation: countries[0]
        ? {
          value: listingStore.intendedParentsLocation,
          label: listingStore.intendedParentsLocation,
          isoCode: countries[0]?.isoCode,
        }
        : null,

      availability: listingStore.whenPlan
        ? {
          value: listingStore.whenPlan,
          label: whenPlanMap[listingStore.whenPlan],
        }
        : null,
      dateOfBirth,
      height: listingStore.height
        ? {
          value: listingStore.height,
          label: heightMap[listingStore.height],
        }
        : null,
      weight: listingStore.weight
        ? {
          value: listingStore.weight,
          label: weightMap[listingStore.weight],
        }
        : null,
      isFirstSurrogacy: listingStore.isFirstSurrogacy,
      hasFrozenEmbryos: listingStore.hasFrozenEmbryos,
      relationshipStatus: listingStore.relationshipStatus,
      hasChildren: listingStore.hasChildren,
      travelWillingness: listingStore.travelWillingness,
      helpWillingness: listingStore.helpWillingness,
    };

    Object.entries(fields).forEach(([key, value]) => setValue(key, value));
  }, [setValue, listingStore]);

  // Handle form submission
  const onSubmit = async (data) => {
    console.log(data);
    listingStore.setSurrogateDetails({
      surrogacyType: data.surrogacyType.value,
      intendedParentsLocation: data.intendedParentsLocation.value,
      whenPlan: data.availability.value,
      dateOfBirth: data.dateOfBirth,
      height: data.height.value,
      weight: data.weight.value,
      isFirstSurrogacy: data.isFirstSurrogacy,
      relationshipStatus: data.relationshipStatus,
      hasChildren: data.hasChildren,
      travelWillingness: data.travelWillingness,
      helpWillingness: data.helpWillingness,
    });

    setListingStep(2);
  };
  return (
    <>
      <div className="space-y-6">
        <div className="space-y-2">
          <h5>Detailed Information</h5>
          <p>
            Fill in the rest of the details to complete the profile. The more information, the
            better the match.
          </p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-base md:text-lg font-medium">Type of Surrogacy</label>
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
                <p className="text-sm text-coral-red">{`${errors.surrogacyType.message}`}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-base md:text-lg font-medium">
                Preferred Intended Parents Location
              </label>
              <Controller
                name="intendedParentsLocation"
                control={control}
                rules={{
                  required: "Preferred Intended Parents Location is required",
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
              {errors.intendedParentsLocation && (
                <p className="text-sm text-coral-red">{`${errors.intendedParentsLocation.message}`}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-base md:text-lg font-medium">Availability</label>
              <Controller
                name="availability"
                control={control}
                rules={{
                  required: "Availability is required",
                }}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={[
                      {
                        value: "Ready to start",
                        label: "Ready to start",
                      },
                      {
                        value: "This year",
                        label: "This year",
                      },
                      {
                        value: "Next year",
                        label: "Next year",
                      },
                      {
                        value: "Unknown",
                        label: "Unknown",
                      },
                    ]}
                    styles={reactSelectStyle}
                    placeholder="Select an option"
                  />
                )}
              />

              {errors.availability && (
                <p className="text-sm text-coral-red">{`${errors.availability.message}`}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-lg text-dark-teal font-medium">Date of Birth</label>
              <div className="flex flex-wrap gap-3">
                <Input
                  variant="outline"
                  fieldType="date"
                  placeholder="23/05/2001"
                  className="uppercase"
                  name="dateOfBirth"
                  {...register("dateOfBirth", {
                    required: "Date of birth is required",
                    validate: {
                      isOver18: (value) => {
                        return (
                          moment().diff(moment(value, "YYYY-MM-DD"), "years") >= 18 ||
                          "You must be at least 18 years old"
                        );
                      },
                    },
                  })}
                />
              </div>
              {errors.dateOfBirth && (
                <p className="text-sm text-coral-red">{`${errors.dateOfBirth.message}`}</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-lg text-dark-teal font-medium">Height</label>
                <Controller
                  name="height"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={heightOptions}
                      styles={reactSelectStyle}
                      placeholder="Height"
                    />
                  )}
                />
                {errors.height && (
                  <p className="text-sm text-coral-red">{`${errors.height.message}`}</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-lg text-dark-teal font-medium">Weight</label>
                <Controller
                  name="weight"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={weightOptions}
                      styles={reactSelectStyle}
                      placeholder="Weight"
                    />
                  )}
                />
                {errors.weight && (
                  <p className="text-sm text-coral-red">{`${errors.weight.message}`}</p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-lg text-dark-teal font-medium">
                Is this her your first surrogacy journey?
              </label>
              <div className="flex gap-3">
                <Controller
                  name="isFirstSurrogacy"
                  control={control}
                  render={({ field }) => (
                    <div className="flex gap-4">
                      <Radio
                        variant="outline"
                        className=""
                        {...field}
                        value={true}
                        text="Yes"
                        checked={field.value === true}
                        onChange={() => field.onChange(true)}
                      />
                      <Radio
                        variant="outline"
                        className=""
                        {...field}
                        value={false}
                        text="No"
                        checked={field.value === false}
                        onChange={() => field.onChange(false)}
                      />
                    </div>
                  )}
                  rules={{
                    validate: (value) =>
                      value === true ||
                      value === false ||
                      "Is this her your first surrogacy journey is required",
                  }}
                />
              </div>
              {errors.isFirstSurrogacy && (
                <p className="text-sm text-coral-red">{`${errors.isFirstSurrogacy.message}`}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-lg text-dark-teal font-medium">Relationship status?</label>
              <div className="flex flex-wrap gap-3">
                <Controller
                  name="relationshipStatus"
                  control={control}
                  render={({ field }) => (
                    <div className="flex flex-wrap gap-4">
                      <Radio
                        variant="outline"
                        className=""
                        {...field}
                        value="SINGLE"
                        text="Single"
                        checked={field.value === "SINGLE"}
                      />
                      <Radio
                        variant="outline"
                        className=""
                        {...field}
                        value="MARRIED"
                        text="Married"
                        checked={field.value === "MARRIED"}
                      />
                      <Radio
                        variant="outline"
                        className=""
                        {...field}
                        value="IN_RELATIONSHIP"
                        text="In a reltionship"
                        checked={field.value === "IN_RELATIONSHIP"}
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
            <div className="space-y-2">
              <label className="text-lg text-dark-teal font-medium">Does she have children?</label>
              <div className="flex gap-3">
                <Controller
                  name="hasChildren"
                  control={control}
                  render={({ field }) => (
                    <div className="flex gap-4">
                      <Radio
                        variant="outline"
                        className=""
                        {...field}
                        value={true}
                        text="Yes"
                        checked={field.value === true}
                        onChange={() => field.onChange(true)}
                      />
                      <Radio
                        variant="outline"
                        className=""
                        {...field}
                        value={false}
                        text="No"
                        checked={field.value === false}
                        onChange={() => field.onChange(false)}
                      />
                    </div>
                  )}
                  rules={{
                    validate: (value) =>
                      value === true || value === false || "Does she have children is required",
                  }}
                />
              </div>
              {errors.hasChildren && (
                <p className="text-sm text-coral-red">{`${errors.hasChildren.message}`}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-lg text-dark-teal font-medium">Willing to travel?</label>
              <div className="flex gap-3">
                <Controller
                  name="travelWillingness"
                  control={control}
                  render={({ field }) => (
                    <div className="flex gap-4">
                      <Radio
                        variant="outline"
                        className=""
                        {...field}
                        value={true}
                        text="Yes"
                        checked={field.value === true}
                        onChange={() => field.onChange(true)}
                      />
                      <Radio
                        variant="outline"
                        className=""
                        {...field}
                        value={false}
                        text="No"
                        checked={field.value === false}
                        onChange={() => field.onChange(false)}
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
                onClick={() => setListingStep(0)}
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
