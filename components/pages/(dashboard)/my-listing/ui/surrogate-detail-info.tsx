"use client";

import Button from "@/components/ui/button";
import { useForm, Controller } from "react-hook-form";
import Select, { components } from "react-select";
import { cn, reactSelectStyle } from "@/lib/utils";
import CountryFlag from "@/components/common/country-flag";
import { FaGlobeAmericas } from "react-icons/fa";
import {
  heightOptions,
  surrogacyTypeOption,
  weightOptions,
  whenPlanMap,
  surrogacyTypeMap,
  helpWillingnessMap,
  helpWillingnessOption,
  whenPlanOption,
  allCountryOptions,
  usCanadaCountryOptions
} from "@/data/data";
import useStep from "@/hooks/state/useStep";
import Radio from "@/components/ui/radio";
import Input from "@/components/ui/input";
import moment from "moment";
import { useListingStore } from "@/hooks/useListing";

export default function SurrogateDetailInfo() {
  const { setListingStep } = useStep();
  const {
    setSurrogateDetails,
    surrogacyType,
    intendedParentsLocation,
    whenPlan,
    dateOfBirth,
    height,
    weight,
    helpWillingness,
    isFirstSurrogacy,
    travelWillingness,
    relationshipStatus,
    hasChildren,
  } = useListingStore();

  const {
    control,
    handleSubmit,
    setValue,
    register,
    formState: { errors },
  } = useForm({
    defaultValues: {
      surrogacyType: surrogacyType ? {
        value: surrogacyType,
        label: surrogacyTypeMap[surrogacyType],
      } : null,
      intendedParentsLocation: intendedParentsLocation ? {
        value: intendedParentsLocation,
        label: intendedParentsLocation,
        isoCode: allCountryOptions.find(c => c.value === intendedParentsLocation)?.isoCode || '',
      } : null,
      whenPlan: whenPlan ? {
        value: whenPlan,
        label: whenPlanMap[whenPlan],
      } : null,
      dateOfBirth: dateOfBirth || '',
      height: height ? {
        value: height,
        label: height,
      } : null,
      weight: weight ? {
        value: weight,
        label: weight,
      } : null,
      helpWillingness: helpWillingness ? {
        value: helpWillingness,
        label: helpWillingnessMap[helpWillingness],
      } : null,
      isFirstSurrogacy,
      relationshipStatus,
      hasChildren,
      travelWillingness,
    }
  });

  const countriesWithWorldwide = [
    ...usCanadaCountryOptions,
    {
      value: "Worldwide",
      label: "Worldwide",
      isoCode: "WW",
    },
  ];

  // Handle form submission
  const onSubmit = async (data) => {
    setSurrogateDetails({
      surrogacyType: data.surrogacyType.value,
      intendedParentsLocation: data.intendedParentsLocation.value,
      whenPlan: data.whenPlan.value,
      dateOfBirth: data.dateOfBirth,
      height: data.height.value,
      weight: data.weight.value,
      helpWillingness: data.helpWillingness.value,
      isFirstSurrogacy: data.isFirstSurrogacy,
      relationshipStatus: data.relationshipStatus,
      hasChildren: data.hasChildren,
      travelWillingness: data.travelWillingness,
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
              <p className="text-lg text-dark-teal font-medium">I am willing to help</p>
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
                    placeholder="Select an option"
                    classNames={{
                      control: (state) =>
                        cn(
                          state,
                          errors.helpWillingness && "!border-red-500"
                        ),
                    }}
                  />
                )}
              />

              {errors.helpWillingness && (
                <p className="text-sm text-coral-red">{`${errors.helpWillingness.message}`}</p>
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
                    options={countriesWithWorldwide}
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
              <label className="text-base md:text-lg font-medium">When do you plan to start your journey?</label>
              <Controller
                name="whenPlan"
                control={control}
                rules={{
                  required: "When do you plan to start your journey is required",
                }}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={whenPlanOption}
                    styles={reactSelectStyle}
                    placeholder="Select an option"
                  />
                )}
              />

              {errors.whenPlan && (
                <p className="text-sm text-coral-red">{`${errors.whenPlan.message}`}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-lg text-dark-teal font-medium">Date of Birth</label>
              <div className="flex flex-wrap gap-3">
                <Input
                  variant="outline"
                  fieldType="date"
                  type="date"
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
