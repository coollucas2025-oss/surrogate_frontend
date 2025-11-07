"use client";
import CountryFlag from "@/components/common/country-flag";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { allCountryOptions, usCanadaCountryOptions } from "@/data/data";
import useStep from "@/hooks/state/useStep";
import { cn, reactSelectStyle } from "@/lib/utils";
import { useListingStore } from "@/hooks/useListing";
import { State } from "country-state-city";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import Select, { components } from "react-select";

export default function CreateListing() {
  const [stateOptions, setStateOptions] = useState([]);
  const [memberType, setMemberType] = useState(null);
  const { setListingStep } = useStep();
  const { setBasicInfo, firstName, lastName, memberType: storeMemberType, country: storeCountry, state: storeState } = useListingStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    control,
    trigger,
  } = useForm({
    defaultValues: {
      firstName: firstName || '',
      lastName: lastName || '',
      memberType: storeMemberType ? {
        value: storeMemberType,
        label: storeMemberType === "PARENT" ? "Intended Parent" : "Surrogate",
      } : null,
      country: storeCountry ? {
        value: storeCountry,
        label: storeCountry,
        isoCode: allCountryOptions.find(c => c.value === storeCountry)?.isoCode,
      } : null,
      state: storeState ? {
        value: storeState,
        label: storeState,
      } : null,
    }
  });

  // Get countries based on member type
  const countries =
    memberType === "SURROGATE"
      ? usCanadaCountryOptions
      : allCountryOptions;

  // Initialize state options if country is already selected
  useEffect(() => {
    if (storeCountry) {
      const countryData = allCountryOptions.find(c => c.value === storeCountry);
      if (countryData) {
        setStateOptions(
          State.getStatesOfCountry(countryData.isoCode).map((state) => ({
            value: state.name,
            label: state.name,
          }))
        );
      }
    }
  }, [storeCountry]);

  // Set memberType state when form is loaded with existing data
  useEffect(() => {
    if (storeMemberType) {
      setMemberType(storeMemberType);
    }
  }, [storeMemberType]);

  // submit
  const onSubmit = (data) => {
    setBasicInfo({
      firstName: data.firstName,
      lastName: data.lastName,
      memberType: data.memberType.value,
      country: data.country.value,
      state: data.state.value,
    });

    setListingStep(1);
  };

  return (
    <>
      <div className="space-y-6">
        <div className="space-y-2">
          <h5>Create a New Listing</h5>
          <p>Provide the user&apos;s profile information.</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-lg text-dark-teal font-medium">Name</label>
              <Input
                variant="outline"
                fieldType="text"
                placeholder="First Name"
                className={cn(errors.firstName && "border-red-500")}
                {...register("firstName", {
                  required: "First Name is required",
                })}
              />
              {errors.firstName && (
                <p className="text-sm text-coral-red">{`${errors.firstName.message}`}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-lg text-dark-teal font-medium">Last Name</label>
              <Input
                variant="outline"
                fieldType="text"
                placeholder="Last Name"
                className={cn(errors.lastName && "border-red-500")}
                {...register("lastName", {
                  required: "Last Name is required",
                })}
              />
              {errors.lastName && (
                <p className="text-sm text-coral-red">{`${errors.lastName.message}`}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-lg text-dark-teal font-medium">Member Type</label>
              <Controller
                name="memberType"
                control={control}
                rules={{
                  required: "Member Type is required",
                }}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={[
                      {
                        label: "Intended Parent",
                        value: "PARENT",
                      },
                      {
                        label: "Surrogate",
                        value: "SURROGATE",
                      },
                    ]}
                    styles={reactSelectStyle}
                    placeholder="Select Member Type"
                    classNames={{
                      control: (state) => cn(state, errors.memberType && "!border-red-500"),
                    }}
                    isSearchable
                    onChange={(selectedOption) => {
                      setMemberType(selectedOption.value);
                      setValue("memberType", selectedOption);
                      setValue("country", null);
                      trigger("memberType");
                    }}
                  />
                )}
              />
              {errors.memberType && (
                <p className="text-sm text-coral-red">{`${errors.memberType.message}`}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-lg text-dark-teal font-medium">Country</label>
              <Controller
                name="country"
                control={control}
                rules={{
                  required: "Country is required",
                }}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={countries.map((country) => ({
                      value: country.value,
                      label: country.label,
                      isoCode: country.isoCode,
                    }))}
                    styles={reactSelectStyle}
                    placeholder="Select Country"
                    isSearchable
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
                    onChange={(selectedOption) => {
                      setStateOptions([]);
                      const states = State.getStatesOfCountry(selectedOption.isoCode);

                      setStateOptions(
                        states.map((state) => ({
                          value: state.name,
                          label: state.name,
                        }))
                      );
                      setValue("country", selectedOption);
                      setValue("state", null);
                      trigger("country");
                    }}
                  />
                )}
              />
              {errors.country && (
                <p className="text-sm text-coral-red">{`${errors.country.message}`}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-lg text-dark-teal font-medium">State</label>
              <Controller
                name="state"
                control={control}
                rules={{
                  required: "State is required",
                }}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={stateOptions}
                    styles={reactSelectStyle}
                    placeholder="Select State"
                    classNames={{
                      control: (state) => cn(state, errors.state && "!border-red-500"),
                    }}
                    isSearchable
                    menuPortalTarget={typeof window !== "undefined" ? document.body : null} // 👈 fix
                    menuPosition="fixed" // 👈 mobile safe
                    menuShouldScrollIntoView={true}
                  />
                )}
              />
              {errors.state && (
                <p className="text-sm text-coral-red">{`${errors.state.message}`}</p>
              )}
            </div>
            <Button variant="danger" className="w-full" aria-label="Continue to next step">
              CONTINUE
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
