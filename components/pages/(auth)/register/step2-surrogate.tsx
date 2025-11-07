"use client";
import Select from "react-select";
import { useEffect, useState } from "react";
import { hasFlag } from "country-flag-icons";
import { IoIosArrowDown } from "react-icons/io";
import * as Flag from "country-flag-icons/react/3x2";
import { Controller, useForm } from "react-hook-form";
import { Field, Listbox, ListboxButton, ListboxOption, ListboxOptions } from "@headlessui/react";

import Button from "@/components/ui/button";
import Radio from "@/components/ui/radio";
import useCompletePercent from "@/hooks/state/useCompletePercent";
import { usCanadaWorldwideOptions, helpWillingnessOption, surrogacyTypeOption, whenPlanOption } from "@/data/data";
import { cn, reactSelectStyle } from "@/lib/utils";
import useProfileData from "@/hooks/state/useProfileData";
import { ISelectedItem } from "@/types";
import { FaGlobeAmericas } from "react-icons/fa";

export default function ParentSurrogateForm({ setStep }) {
  const { setPercent } = useCompletePercent();
  const profileData = useProfileData();

  useEffect(() => {
    setPercent(50);
    const storedLocation = profileData.intendedParentsLocation;
    if (storedLocation && typeof storedLocation !== 'string') {
      setCountry(storedLocation as ISelectedItem);
    }
  }, [setPercent, profileData.intendedParentsLocation]);

  const [country, setCountry] = useState<ISelectedItem | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    trigger,
    setValue,
  } = useForm({
    defaultValues: {
      surrogacyType: profileData.surrogacyType,
      isFirstSurrogacy: profileData.isFirstSurrogacy,
      isAgencyInvolved: profileData.isAgencyInvolved,
      helpWillingness: profileData.helpWillingness,
      intendedParentsLocation: profileData.intendedParentsLocation,
      whenPlan: profileData.whenPlan,
    },
  });

  // country handle change
  const intendedParentsLocationChangeHandle = (selected: ISelectedItem) => {
    setValue("intendedParentsLocation", selected);
    setCountry(selected);
    trigger("intendedParentsLocation");
  };

  // country flag
  const CountryFlag = ({ countryCode, className = "w-6 h-6" }) => {
    if (!countryCode || !hasFlag(countryCode)) return null;
    const FlagComponent = Flag[countryCode];
    return <FlagComponent className={className} />;
  };

  // submit
  const onSubmit = (data) => {
    profileData.setFields({
      surrogacyType: data.surrogacyType,
      isFirstSurrogacy: data.isFirstSurrogacy,
      isAgencyInvolved: data.isAgencyInvolved,
      helpWillingness: data.helpWillingness,
      intendedParentsLocation: data.intendedParentsLocation,
      whenPlan: data.whenPlan,
    });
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
                {/* Type of Surrogacy */}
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
                          control: (state) => cn(state, errors.surrogacyType && "!border-red-500"),
                        }}
                        isSearchable
                      />
                    )}
                  />

                  {errors.surrogacyType && (
                    <p className="text-sm text-coral-red font-sat">{`${errors.surrogacyType.message}`}</p>
                  )}
                </div>

                {/* First Journey */}
                <div className="space-y-2">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">
                    Is this your first surrogacy journey?
                  </p>
                  <div className="flex gap-3">
                    <Controller
                      name="isFirstSurrogacy"
                      control={control}
                      render={({ field }) => (
                        <div className="flex gap-4">
                          <Radio
                            variant="outline"
                            className="font-sat rounded-md max-w-[89px] w-[89px]"
                            {...field}
                            value={true}
                            text="Yes"
                            checked={field.value === true}
                            onChange={() => field.onChange(true)}
                            aria-label="Yes, this is my first surrogacy journey"
                          />
                          <Radio
                            variant="outline"
                            className="font-sat rounded-md max-w-[89px] w-[89px]"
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
                    <p className="text-sm text-coral-red font-sat">{`${errors.isFirstSurrogacy.message}`}</p>
                  )}
                </div>

                {/* isAgencyInvolved */}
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
                            className="font-sat rounded-md max-w-[89px] w-[89px]"
                            {...field}
                            value={true}
                            text="Yes"
                            checked={field.value === true}
                            onChange={() => field.onChange(true)}
                            aria-label="Yes, I am working with an agency"
                          />
                          <Radio
                            variant="outline"
                            className="font-sat rounded-md max-w-[89px] w-[89px]"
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

                {/* willing to Help */}
                <div className="space-y-2">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">I am willing to help</p>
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
                        styles={{
                          ...reactSelectStyle,
                          menuPortal: (base) => ({
                            ...base,
                            zIndex: 9999
                          })
                        }}
                        menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                        menuPosition="fixed" placeholder="Select an option"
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
                    <p className="text-sm text-coral-red font-sat">{`${errors.helpWillingness.message}`}</p>
                  )}
                </div>

                {/* Parent Location */}
                <div className="space-y-2">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">Preferred Parent Location</p>
                  <Field>
                    <Listbox value={country} by="name" onChange={intendedParentsLocationChangeHandle}>
                      <ListboxButton
                        className={cn(
                          "h-12 w-full px-3 border border-dark-gray font-normal leading-[150%] focus:outline-none rounded-md text-start text-dark-teal flex items-center justify-between",
                          errors.intendedParentsLocation && "border-red-500"
                        )}
                        aria-label="Select preferred parent location"
                      >
                        <div className="flex items-center gap-2">
                          {country?.value === "Worldwide" ? (
                            <FaGlobeAmericas size={20} />
                          ) : (
                            <CountryFlag countryCode={country?.isoCode} />
                          )}
                          {country?.label || "--Select Country--"}
                        </div>
                        <IoIosArrowDown />
                      </ListboxButton>
                      <ListboxOptions
                        className="bg-white shadow-md overflow-x-hidden w-[var(--button-width)]"
                        anchor="bottom"
                      >
                        {usCanadaWorldwideOptions.map((item) => (
                          <ListboxOption
                            key={item.value}
                            value={item}
                            className="p-4 cursor-pointer text-ui-gray-300 hover:bg-ui-gray-100 transition-all duration-300 flex items-center gap-2"
                          >
                            <div className="flex items-center gap-2">
                              {item.value === "Worldwide" ? (
                                <FaGlobeAmericas size={20} />
                              ) : (
                                <CountryFlag countryCode={item.isoCode} />
                              )}
                              <span>{item.label}</span>
                            </div>
                          </ListboxOption>
                        ))}
                      </ListboxOptions>
                    </Listbox>
                  </Field>
                  <Controller
                    name="intendedParentsLocation"
                    control={control}
                    rules={{
                      required: "Preferred Parent Location is required"
                    }}
                    render={({ field }) => (
                      <input
                        type="hidden"
                        data-testid="intendedParentsLocation-validator"
                        {...field}
                        value={field.value && typeof field.value !== 'string' ? field.value.value || '' : ''}
                      />
                    )}
                  />
                  {errors.intendedParentsLocation && (
                    <p className="text-sm text-coral-red font-sat">{`${errors.intendedParentsLocation.message}`}</p>
                  )}
                </div>

                {/* When do you plan */}
                <div className="space-y-2">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">
                    When do you plan to start your journey?
                  </p>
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
                        styles={{
                          ...reactSelectStyle,
                          menuPortal: (base) => ({
                            ...base,
                            zIndex: 9999
                          })
                        }}
                        menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                        menuPosition="fixed"
                        placeholder="Select an option"
                        classNames={{
                          control: (state) => cn(state, errors.whenPlan && "!border-red-500"),
                        }}
                      />
                    )}
                  />

                  {errors.whenPlan && (
                    <p className="text-sm text-coral-red font-sat">{`${errors.whenPlan.message}`}</p>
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
