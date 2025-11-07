"use client";

import { useEffect, useState } from "react";
import Input from "@/components/ui/input";
import { State } from "country-state-city";
import { Field, Listbox, ListboxButton, ListboxOption, ListboxOptions } from "@headlessui/react";
import Button from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import { cn, reactSelectStyle } from "@/lib/utils";
import { IoIosArrowDown } from "react-icons/io";
import Select from "react-select";
import CountryFlag from "@/components/common/country-flag";
import useCompletePercent from "@/hooks/state/useCompletePercent";
import useProfileData from "@/hooks/state/useProfileData";
import { ISelectedItem } from "@/types";

export default function Step1Agency({ setStep }) {
  const { setPercent } = useCompletePercent();
  const profileData = useProfileData();
  const [country, setCountry] = useState<ISelectedItem | null>(null);

  useEffect(() => {
    setPercent(30); // Update state after mount, avoiding direct call in render
  }, [setPercent]);

  const countries: ISelectedItem[] = [
    {
      label: "United States",
      value: "United States",
      isoCode: "US",
    },
    {
      label: "Canada",
      value: "Canada",
      isoCode: "CA",
    },
  ];

  const countryChangeHandle = (selected: ISelectedItem) => {
    setCountry(selected);
    setValue("country", selected);
    trigger("country");
  };

  const states = country?.isoCode
    ? State.getStatesOfCountry(country.isoCode).map((state) => ({
      value: state.name,
      label: state.name,
      isoCode: state.isoCode,
    }))
    : [];

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    trigger,
    control,
  } = useForm({
    defaultValues: {
      name: profileData.name,
      country: profileData.country,
      state: profileData.state,
    },
  });

  const onSubmit = (data) => {
    profileData.setFields({
      name: data.name,
      country: data.country,
      state: data.state,
    });

    setStep(2);
  };

  return (
    <>
      <div className="space-y-8">
        <div className="space-y-2 text-center">
          <h4 className="font-cab text-[#002D40] text-[28px] font-bold leading-[120%] md:text-[40px] max-w-full">
            Tell Us About Yourself
          </h4>
          <p className="font-sat font-normal text-base leading-[150%] text-[#002D40]">
            We&apos;re excited to learn more about you.
          </p>
        </div>
        <div className="space-y-8 px-4 md:px-6 lg:px-10">
          <div className="flex flex-col gap-2">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="space-y-6">
                {/* Company Name */}
                <div className="space-y-2">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">Enter Your Company Name</p>
                  <Input
                    variant="outline"
                    fieldType="text"
                    name="name"
                    className={cn(
                      "w-full rounded-md border text-[#002D40] bg-transparent px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid",
                      errors.name ? "border-coral-red" : "border-[#EAEAEA]"
                    )}
                    {...register("name", {
                      required: "Company Name is required",
                    })}
                    placeholder="Enter Your Company Name"
                  />
                  {errors.name && <p className="text-sm text-coral-red font-sat">{`${errors.name.message}`}</p>}
                </div>
                {/* Country */}
                <div className="space-y-2">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">Select Your Country</p>
                  <Field>
                    <Listbox value={country} onChange={countryChangeHandle}>
                      <ListboxButton
                        className={cn(
                          "leading-[150%] font-sat text-start flex items-center justify-between w-full rounded-md border text-[#9CA3AF] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid",
                          errors.country && "border-coral-red"
                        )}
                        aria-label="Select your country"
                      >
                        <div className="flex items-start gap-2 font-sat">
                          <p className="text-[#002D40]">
                            {country && <CountryFlag countryCode={country.isoCode} />}
                          </p>
                          <p
                            className={cn(
                              "font-sat",
                              country?.label ? "text-[#002D40]" : "text-[#9CA3AF]"
                            )}
                          >
                            {country?.label || "Please Select Your Country"}
                          </p>
                        </div>
                        <IoIosArrowDown />
                      </ListboxButton>
                      <ListboxOptions
                        className="bg-white shadow-md  overflow-x-hidden w-[var(--button-width)]"
                        anchor="bottom"
                      >
                        {countries.map((item, i) => (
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
                    name="country"
                    {...register("country", {
                      required: "Country is required",
                    })}
                  />
                  {errors.country && (
                    <p className="text-sm text-coral-red font-sat">{`${errors.country.message}`}</p>
                  )}
                </div>
                <div className="space-y-2 relative">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">Select Your State</p>
                  <Controller
                    name="state"
                    control={control}
                    rules={{
                      required: "State is required",
                    }}
                    render={({ field }) => (
                      <Select
                        {...field}
                        options={states}
                        styles={{
                          ...reactSelectStyle,
                          placeholder: (base) => ({
                            ...base,
                            color: "#9CA3AF",
                            fontWeight: "500",
                          }),
                          menu: (provided) => ({
                            ...provided,
                            zIndex: 9999,
                          }),
                          menuPortal: (provided) => ({
                            ...provided,
                            zIndex: 9999,
                          }),
                        }}
                        placeholder="Please Select Your State"
                        classNames={{
                          control: (state) =>
                            cn(
                              "w-full rounded-md border bg-transparent text-[#002D40] placeholder:text-[#d1d5db] font-medium font-sat h-[48px] border-solid ",
                              errors.state ? "border-coral-red" : "border-[#EAEAEA]"
                            ),
                        }}
                        isSearchable
                        menuPosition="fixed"
                        menuPlacement="auto"
                        menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                      />
                    )}
                  />
                  {errors.state && <p className="text-sm text-coral-red font-sat">{`${errors.state.message}`}</p>}
                </div>
                <Button variant="danger" className="w-full shadow-md font-sat font-medium" aria-label="Continue to next step">
                  CONTINUE
                </Button>
              </div>
            </form>
          </div>
        </div >
      </div >
    </>
  );
}
