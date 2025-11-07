"use client";

import Button from "@/components/ui/button";
import { useForm, Controller } from "react-hook-form";
import Select, { components } from "react-select";
import { Country } from "country-state-city";
import { reactSelectStyle } from "@/lib/utils";
import CountryFlag from "@/components/common/country-flag";
import { surrogacyTypeOption, usCanadaCountryOptions, whenPlanOption } from "@/data/data";
import useStep from "@/hooks/state/useStep";
import Radio from "@/components/ui/radio";
import { useListingStore } from "@/hooks/useListing";

export default function ParentDetailInfo() {
  const { setListingStep } = useStep();
  const {
    setParentDetails,
    surrogacyType,
    surrogateLocation,
    whenPlan,
    isFirstSurrogacy,
    hasFrozenEmbryos,
    relationshipStatus,
    hasChildren,
    travelWillingness
  } = useListingStore();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      surrogacyType: surrogacyType ? surrogacyTypeOption.find(option => option.value === surrogacyType) : null,
      surrogateLocation: surrogateLocation ? {
        value: surrogateLocation,
        label: surrogateLocation,
        icon: Country.getAllCountries().find(c => c.name === surrogateLocation)?.isoCode || 'Worldwide',
      } : null,
      whenPlan: whenPlan ? {
        value: whenPlan,
        label: whenPlan,
      } : null,
      isFirstSurrogacy,
      hasFrozenEmbryos,
      relationshipStatus,
      hasChildren,
      travelWillingness,
    }
  });

  // Handle form submission
  const onSubmit = async (data) => {
    setParentDetails({
      surrogacyType: data.surrogacyType.value,
      surrogateLocation: data.surrogateLocation.value,
      whenPlan: data.whenPlan.value,
      isFirstSurrogacy: data.isFirstSurrogacy,
      hasFrozenEmbryos: data.hasFrozenEmbryos,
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
              <label className="text-base md:text-lg font-medium">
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
                            <CountryFlag countryCode={data.isoCode} />
                            <span>{data.label}</span>
                          </div>
                        </components.Option>
                      ),
                      SingleValue: ({ data, ...props }) => (
                        <components.SingleValue {...props} data={data}>
                          <div className="flex items-center gap-2">
                            <CountryFlag countryCode={data.isoCode} />
                            <span>{data.label}</span>
                          </div>
                        </components.SingleValue>
                      ),
                    }}
                  />
                )}
              />
              {errors.surrogateLocation && (
                <p className="text-sm text-coral-red">{`${errors.surrogateLocation.message}`}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-base md:text-lg font-medium">Availability</label>
              <Controller
                name="whenPlan"
                control={control}
                rules={{
                  required: "Availability is required",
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
              <label className="text-lg text-dark-teal font-medium">
                Is this they first surrogacy journey?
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
                      "Is this they first surrogacy journey is required",
                  }}
                />
              </div>
              {errors.isFirstSurrogacy && (
                <p className="text-sm text-coral-red">{`${errors.isFirstSurrogacy.message}`}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-lg text-dark-teal font-medium">
                Do they have frozen embroys?
              </label>
              <div className="flex gap-3">
                <Controller
                  name="hasFrozenEmbryos"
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
                      "Do they have frozen embroys is required",
                  }}
                />
              </div>
              {errors.hasFrozenEmbryos && (
                <p className="text-sm text-coral-red">{`${errors.hasFrozenEmbryos.message}`}</p>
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
              <label className="text-lg text-dark-teal font-medium">Do they have children?</label>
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
                      value === true || value === false || "Do you have children is required",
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
              <Button className="w-full" variant="danger" type="submit" aria-label="Continue to next step">
                CONTINUE
              </Button>
              <Button
                className="w-full"
                variant="danger-outline"
                type="button"
                onClick={() => setListingStep(0)}
                aria-label="Go back to previous step"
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
