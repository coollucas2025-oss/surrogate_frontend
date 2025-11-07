"use client";

import Select from "react-select";
import { useEffect, useState, useMemo } from "react";
import { IoIosArrowDown } from "react-icons/io";
import { Controller, useForm } from "react-hook-form";
import { State } from "country-state-city";
import { Field, Listbox, ListboxButton, ListboxOption, ListboxOptions } from "@headlessui/react";

import { useAuth } from "@/app/authProvider";
import { allCountryOptions, usCanadaCountryOptions } from "@/data/data";
import { cn, reactSelectStyle } from "@/lib/utils";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import CountryFlag from "@/components/common/country-flag";
import useCompletePercent from "@/hooks/state/useCompletePercent";
import useProfileData from "@/hooks/state/useProfileData";
import { ISelectedItem } from "@/types";

export default function Step1({ setStep }) {
  const { user } = useAuth();
  const role = user.role;
  const { setPercent } = useCompletePercent();
  const profileData = useProfileData();
  const [country, setCountry] = useState<ISelectedItem | null>(null);

  const countries = useMemo(() => {
    return role === "SURROGATE" ?
      usCanadaCountryOptions :
      allCountryOptions;
  }, [role]);

  useEffect(() => {
    setPercent(25);
    if (!profileData.role) {
      profileData.setField("role", role);
    }

    const storedCountry = profileData.country;
    if (storedCountry) {
      setCountry(countries.find((c) => c.value === (typeof storedCountry !== 'string' ? storedCountry.value : storedCountry)));
    }
  }, [setPercent, profileData, role, countries]);

  const countryChangeHandle = (selected) => {
    setCountry(selected);
    setValue("country", selected);
    trigger("country");
  };

  const states = country?.isoCode
    ? State.getStatesOfCountry(country.isoCode).map((state) => ({
      label: state.name,
      value: state.name,
    }))
    : [];

  const {
    register,
    handleSubmit,
    formState: { errors },
    trigger,
    setValue,
    control,
  } = useForm({
    defaultValues: {
      firstName: profileData.firstName,
      lastName: profileData.lastName,
      country: profileData.country,
      state: profileData.state,
    },
  });


  const onSubmit = (data) => {
    profileData.setFields({
      firstName: data.firstName,
      lastName: data.lastName,
      country: data.country,
      state: data.state,
      role: role || profileData.role,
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

                {/* firstName */}
                <div className="space-y-2">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">Enter Your First Name</p>
                  <Input
                    variant="outline"
                    fieldType="text"
                    name="firstName"
                    className={cn(
                      "w-full rounded-md border text-[#002D40] bg-transparent outline-none  px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid",
                      errors.firstName ? "border-coral-red" : "border-[#EAEAEA]"
                    )}
                    {...register("firstName", {
                      required: "First Name is required",
                    })}
                    placeholder="Please Enter Your First Name"
                  />
                  {errors.firstName && (
                    <p className="text-sm text-coral-red font-sat">{`${errors.firstName.message}`}</p>
                  )}
                </div>

                {/* lastName */}
                <div className="space-y-2">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">Enter Your Last Name</p>
                  <Input
                    variant="outline"
                    fieldType="text"
                    placeholder="Please Enter Your Last Name"
                    className={cn(
                      "w-full rounded-md border text-[#002D40] bg-transparent outline-none px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid",
                      errors.lastName ? "border-coral-red" : "border-[#EAEAEA]"
                    )}
                    {...register("lastName", {
                      required: "Last Name is required",
                    })}
                  />
                  {errors.lastName && (
                    <p className="text-sm text-coral-red font-sat">{`${errors.lastName.message}`}</p>
                  )}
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
                        className={cn(
                          "bg-white shadow-md  overflow-x-hidden w-[var(--button-width)]",
                          role === "PARENT" && "h-[250px]"
                        )}
                        anchor="bottom"
                      >
                        {countries.map((item, i) => (
                          <ListboxOption
                            key={item.value}
                            value={item}
                            className="p-4 cursor-pointer font-sat font-normal text-ui-gray-300 hover:bg-ui-gray-100 transition-all duration-500 flex items-center gap-2"
                          >
                            <CountryFlag countryCode={item.isoCode} />
                            {item.label}
                          </ListboxOption>
                        ))}
                      </ListboxOptions>
                    </Listbox>
                  </Field>
                  <Controller
                    name="country"
                    control={control}
                    rules={{
                      required: "Country is required"
                    }}
                    render={({ field }) => (
                      <input
                        type="hidden"
                        data-testid="country-validator"
                        {...field}
                        value={field.value && typeof field.value !== 'string' ? field.value.value || '' : ''}
                      />
                    )}
                  />
                  {errors.country && (
                    <p className="text-sm text-coral-red font-sat">{`${errors.country.message}`}</p>
                  )}
                </div>

                {/* State */}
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
                          menu: (base) => ({
                            ...base,
                            position: 'absolute',
                            zIndex: 50,
                          }),
                          menuPortal: (base) => ({
                            ...base,
                            zIndex: 9999
                          })

                        }}
                        placeholder="Please Select Your State"
                        classNames={{
                          control: (state) =>
                            cn(
                              "leading-[150%] font-sat text-start flex items-center justify-between w-full rounded-md border text-[#9CA3AF] font-medium font-sat h-[48px] border-[#EAEAEA] border-solid",
                              (errors.state || errors.state) ? "border-coral-red" : "border-[#EAEAEA]"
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

                {/* Continue Button */}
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
