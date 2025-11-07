"use client";

import Select from "react-select";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { IoIosArrowDown } from "react-icons/io";
import { Field, Listbox, ListboxButton, ListboxOption, ListboxOptions } from "@headlessui/react";

import Radio from "@/components/ui/radio";
import Button from "@/components/ui/button";
import { cn, reactSelectStyle } from "@/lib/utils";
import useCompletePercent from "@/hooks/state/useCompletePercent";
import useProfileData from "@/hooks/state/useProfileData";
import { usCanadaCountryOptions, surrogacyTypeOption } from "@/data/data";
import CountryFlag from "@/components/common/country-flag";
import { ISelectedItem } from "@/types";

export default function ParentSurrogateForm({ setStep }) {
  const { setPercent } = useCompletePercent();
  const profileData = useProfileData();

  useEffect(() => {
    setPercent(50);
  }, [setPercent]);

  const [country, setCountry] = useState<ISelectedItem | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    trigger,
  } = useForm({
    defaultValues: {
      surrogacyType: profileData.surrogacyType,
      country: profileData.country,
      isFirstSurrogacy: profileData.isFirstSurrogacy,
      isAgencyInvolved: profileData.isAgencyInvolved,
      hasFrozenEmbryos: profileData.hasFrozenEmbryos,
      surrogateLocation: profileData.surrogateLocation,
    },
  });

  // country handle change
  const countryHandleChange = (selected) => {
    setValue("surrogateLocation", selected);
    setCountry(selected);
    trigger("surrogateLocation");
  };

  // submit
  const onSubmit = (data) => {
    // Update global profile data
    profileData.setFields({
      surrogacyType: data.surrogacyType,
      isFirstSurrogacy: data.isFirstSurrogacy,
      isAgencyInvolved: data.isAgencyInvolved,
      hasFrozenEmbryos: data.hasFrozenEmbryos,
      surrogateLocation: data.surrogateLocation,
    });

    // Go to next step
    setStep(3);
  };

  return (
    <>
      <div className="space-y-8">
        <div className="space-y-2 text-center">
          <h4 className="font-cab text-[#002D40] text-[28px] font-bold leading-[120%] md:text-[40px] max-w-full">Your Surrogacy Journey</h4>
          <p className="font-sat font-normal text-base leading-[150%] text-[#002D40]">Help us understand your ideal surrogacy journey.</p>
        </div>
        <div className="space-y-8 px-4 md:px-6 lg:px-10">
          <div className="flex flex-col gap-2">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="space-y-6">
                <div className="space-y-2">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">Type of Surrogacy</p>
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
                        placeholder="Select an option"
                        classNames={{
                          control: (state) => cn(
                            "leading-[150%] font-sat text-start flex items-center justify-between w-full rounded-md border text-[#9CA3AF] font-medium font-sat h-[48px] border-[#EAEAEA] border-solid",
                            state, errors.surrogacyType && "!border-red-500"),
                        }}
                        isSearchable
                      />
                    )}
                  />

                  {errors.surrogacyType && (
                    <p className="text-sm text-coral-red font-sat">{`${errors.surrogacyType.message}`}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">Preferred Surrogate Location</p>
                  <Field>
                    <Listbox value={country} by="name" onChange={countryHandleChange}>
                      <ListboxButton
                        className={cn(
                          "leading-[150%] font-sat text-start flex items-center justify-between w-full rounded-md border text-[#9CA3AF] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid",
                          errors.country && "!border-red-500"
                        )}
                        aria-label="Select preferred surrogate location"
                      >
                        <div className="font-sat">
                          <div className="text-[#002D40] flex items-center gap-2">
                            {
                              country && (
                                <p >
                                  {country && <CountryFlag countryCode={country.isoCode} />}
                                </p>
                              )
                            }
                            <p
                              className={cn(
                                "font-sat",
                                country?.label ? "text-[#002D40]" : "text-[#9CA3AF]"
                              )}
                            >
                              {country?.label || "Please Select Your Country"}
                            </p>
                          </div>
                        </div>
                        <IoIosArrowDown />
                      </ListboxButton>
                      <ListboxOptions
                        className="bg-white shadow-md overflow-x-hidden w-[var(--button-width)]"
                        anchor="bottom"
                      >
                        {usCanadaCountryOptions
                          .map((item) => (
                            <ListboxOption
                              key={item.value}
                              value={item}
                              className="p-4 cursor-pointer text-ui-gray-300 hover:bg-ui-gray-100 transition-all duration-500 flex items-center gap-2"
                            >
                              <CountryFlag countryCode={item.isoCode} />
                              {item.label}
                            </ListboxOption>
                          ))}
                      </ListboxOptions>
                    </Listbox>
                  </Field>
                  <input
                    hidden
                    type="text"
                    name="surrogateLocation"
                    className="font-normal font-sat"
                    value={country?.value ?? ""}
                    {...register("surrogateLocation", {
                      required: "Location is required",
                    })}
                  />
                  {errors.surrogateLocation && (
                    <p className="text-sm text-coral-red font-sat">{`${errors.surrogateLocation.message}`}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">
                    Is this your first surrogacy journey?
                  </p>
                  <div className="flex gap-3">
                    <Controller
                      name="isFirstSurrogacy"
                      control={control}
                      render={({ field }) => (
                        <div className="flex gap-3">
                          <Radio
                            variant="outline"
                            className="font-sat rounded-md max-w-[89px] w-[89px] bg-transparent"
                            {...field}
                            value={true}
                            text="Yes"
                            checked={field.value === true}
                            onChange={() => field.onChange(true)}
                            aria-label="Yes, this is my first surrogacy journey"
                          />
                          <Radio
                            variant="outline"
                            className="font-sat rounded-md max-w-[89px] w-full  bg-transparent"
                            {...field}
                            value={false}
                            text="No"
                            checked={field.value === false}
                            onChange={() => field.onChange(false)}
                            aria-label="No, this is not my first surrogacy journey"
                          />
                        </div>
                      )}
                      rules={{
                        validate: (value) =>
                          value === true ||
                          value === false ||
                          "First Surrogacy Journey is required",
                      }}
                    />
                  </div>
                  {errors.isFirstSurrogacy && (
                    <p className="text-sm text-coral-red">{`${errors.isFirstSurrogacy.message}`}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">
                    Are you working with an agency?
                  </p>
                  <div className="flex gap-3">
                    <Controller
                      name="isAgencyInvolved"
                      control={control}
                      render={({ field }) => (
                        <div className="flex gap-4">
                          <Radio
                            variant="outline"
                            className="font-sat rounded-md max-w-[89px] w-[89px] bg-transparent"
                            {...field}
                            value={true}
                            text="Yes"
                            checked={field.value === true}
                            onChange={() => field.onChange(true)}
                            aria-label="Yes, I am working with an agency"
                          />
                          <Radio
                            variant="outline"
                            className="font-sat rounded-md max-w-[89px] w-[89px] bg-transparent"
                            {...field}
                            value={false}
                            text="No"
                            checked={field.value === false}
                            onChange={() => field.onChange(false)}
                            aria-label="No, I am not working with an agency"
                          />
                        </div>
                      )}
                      rules={{
                        validate: (value) =>
                          value === true || value === false || "Working Agency is required",
                      }}
                    />
                  </div>
                  {errors.isAgencyInvolved && (
                    <p className="text-sm text-coral-red">{`${errors.isAgencyInvolved.message}`}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">Do you have frozen embryos?</p>
                  <div className="flex gap-3">
                    <Controller
                      name="hasFrozenEmbryos"
                      control={control}
                      render={({ field }) => (
                        <div className="flex gap-3">
                          <Radio
                            variant="outline"
                            className="font-sat rounded-md max-w-[89px] w-[89px] bg-transparent"
                            {...field}
                            value={true}
                            text="Yes"
                            checked={field.value === true}
                            onChange={() => field.onChange(true)}
                            aria-label="Yes, I have frozen embryos"
                          />
                          <Radio
                            variant="outline"
                            className="font-sat rounded-md max-w-[89px] w-[89px] bg-transparent"
                            {...field}
                            value={false}
                            text="No"
                            checked={field.value === false}
                            onChange={() => field.onChange(false)}
                            aria-label="No, I do not have frozen embryos"
                          />
                        </div>
                      )}
                      rules={{
                        validate: (value) =>
                          value === true || value === false || "Frozen Embryos is required",
                      }}
                    />
                  </div>
                  {errors.hasFrozenEmbryos && (
                    <p className="text-sm text-coral-red font-sat">{`${errors.hasFrozenEmbryos.message}`}</p>
                  )}
                </div>
                <Button variant="danger" className="w-full shadow-md font-sat font-medium" aria-label="Continue to next step">
                  CONTINUE
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
