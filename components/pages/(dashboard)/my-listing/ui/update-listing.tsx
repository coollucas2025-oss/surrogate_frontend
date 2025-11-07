"use client";
import CountryFlag from "@/components/common/country-flag";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { useListingStore } from "@/hooks/useListing";
import useStep from "@/hooks/state/useStep";
import { cn, reactSelectStyle } from "@/lib/utils";
import { State } from "country-state-city";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import Select, { components } from "react-select";
import { usCanadaCountryOptions } from "@/data/data";
import { allCountryOptions } from "@/data/data";

export default function UpdateListing() {
  const [stateOptions, setStateOptions] = useState([]);
  const { setListingStep } = useStep();
  const {
    firstName, lastName, country, state,
    memberType,
    setBasicInfo,
  } = useListingStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    control,
    trigger,
  } = useForm({
    defaultValues: {
      firstName: firstName || "",
      lastName: lastName || "",
      country: country || "",
      state: state || "",
    },
  });

  // Get countries based on member type
  const countries =
    memberType === "PARENT"
      ? allCountryOptions
      : usCanadaCountryOptions;

  // Populate fields with local storage data
  useEffect(() => {
    if (!memberType) return;

    const defualtCountry = allCountryOptions.find((item) => item.value === country);

    setStateOptions(
      State.getStatesOfCountry(defualtCountry?.isoCode || "").map((state) => ({
        value: state.name,
        label: state.name,
      }))
    );

    const fields = {
      firstName: firstName || "",
      lastName: lastName || "",
      country: country
        ? {
          value: defualtCountry?.value,
          label: defualtCountry?.label,
          isoCode: defualtCountry?.isoCode,
        }
        : null,
      state: state ? { value: state, label: state } : null,
    };

    Object.entries(fields).forEach(([key, value]) => {
      setValue(key as keyof typeof fields, value as string);
    });
  }, [memberType, setValue, country, firstName, lastName, state]);

  // Submit
  const onSubmit = (data) => {
    setBasicInfo({
      firstName: data.firstName,
      lastName: data.lastName,
      memberType: memberType,
      country: data.country.value,
      state: data.state.value,
    });
    setListingStep(1);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h5>Update Listing</h5>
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
              <p className="text-sm text-coral-red">{errors.firstName.message}</p>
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
            {errors.lastName && <p className="text-sm text-coral-red">{errors.lastName.message}</p>}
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
                  styles={{
                    ...reactSelectStyle,
                    menu: (provided) => ({
                      ...provided,
                      zIndex: 9999,
                    }),
                    menuPortal: (provided) => ({
                      ...provided,
                      zIndex: 9999,
                    }),
                  }}
                  placeholder="Select Country"
                  isSearchable
                  menuPortalTarget={document.body}
                  menuPosition="fixed"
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
                    setValue("state", "");
                    trigger("country");
                  }}
                />
              )}
            />
            {errors.country && <p className="text-sm text-coral-red">{errors.country.message}</p>}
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
                  styles={{
                    ...reactSelectStyle,
                    menu: (provided) => ({
                      ...provided,
                      zIndex: 9999,
                    }),
                    menuPortal: (provided) => ({
                      ...provided,
                      zIndex: 9999,
                    }),
                  }}
                  placeholder="Select State"
                  value={field.value || null}
                  menuPortalTarget={document.body}
                  menuPosition="fixed"
                />
              )}
            />
            {errors.state && <p className="text-sm text-coral-red">{errors.state.message}</p>}
          </div>

          <Button 
          aria-label="ui-continue-to-next-step"
          variant="danger" className="w-full">
            CONTINUE
          </Button>
        </div>
      </form>
    </div>
  );
}
