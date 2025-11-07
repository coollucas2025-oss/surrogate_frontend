"use client";

import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { useEffect, useId, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import Select, { components } from "react-select";
import { State } from "country-state-city";
import {
  atRegex,
  emailRegex,
  phoneRegex,
  reactSelectStyle,
  urlRegex,
} from "@/lib/utils";
import CountryFlag from "@/components/common/country-flag";
import Textarea from "@/components/ui/textarea";
import ImageCropper from "@/components/common/image-cropper";
import Aleart1 from "@/components/common/alerts/aleart-1";
import { useAuth } from "@/app/authProvider";
import { toast } from "sonner";
import {
  allCountryOptions,
  groupMap,
  journeyMap,
  journeyOption,
  matchingMap,
  matchingOption,
  membershipMap,
  membershipOption,
  operatingTimeMap,
  operatingTimeOption,
  roleOptions,
  serviceMap,
  serviceOption,
  usCanadaCountryOptions,
  whetherMap,
  whetherOption
} from "@/data/data";
import { useUpdateProfile } from "@/api";

export default function AgencyAboutForm() {
  const { user, refreshUser } = useAuth();
  const [fileError, setFileError] = useState("");
  const [states, setStates] = useState([]);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const updateProfileMutation = useUpdateProfile();

  const fileId = useId();

  const {
    control,
    handleSubmit,
    register,
    trigger,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      companyName: "",
      country: null,
      state: null,
      group: null,
      services: [],
      matching: null,
      journey: null,
      membership: [],
      operatingTime: null,
      workInternational: null,
      about: "",
      avatar: null,
    }
  });

  // Set default values
  useEffect(() => {
    if (!user) return;

    const defaultCountry = allCountryOptions.find(
      (item) => item.value === user?.country
    );

    const defaultState = defaultCountry?.isoCode ?
      State.getStatesOfCountry(defaultCountry.isoCode).find(
        (item) => item.name === user?.state
      ) : null;

    setStates(defaultCountry?.isoCode ? State.getStatesOfCountry(defaultCountry.isoCode) : []);

    const fields = {
      companyName: user?.name || "",
      country: defaultCountry
        ? {
          value: defaultCountry.value,
          label: defaultCountry.label,
          isoCode: defaultCountry.isoCode,
        }
        : null,
      state: defaultState
        ? {
          value: defaultState.name,
          label: defaultState.name,
        }
        : null,
      group: user?.group ? {
        value: user.group,
        label: groupMap[user.group] || "",
      } : null,
      services: Array.isArray(user?.services) ? user.services.map((item) => ({
        value: item,
        label: serviceMap[item] || item,
      })) : [],
      matching: user?.matching
        ? {
          value: user.matching,
          label: matchingMap[user.matching] || user.matching,
        }
        : null,
      journey: user?.journey
        ? {
          value: user.journey,
          label: journeyMap[user.journey] || user.journey,
        }
        : null,
      membership: Array.isArray(user?.membership) ? user.membership.map((item) => ({
        value: item,
        label: membershipMap[item] || item,
      })) : [],
      operatingTime: user?.operatingTime
        ? {
          value: user.operatingTime,
          label: operatingTimeMap[user.operatingTime] || user.operatingTime,
        }
        : null,
      workInternational:
        user?.workInternational !== undefined && user?.workInternational !== null
          ? {
            value: user.workInternational,
            label: whetherMap[user.workInternational] || "",
          }
          : null,
      about: user?.about || "",
      avatar: user?.avatar || null,
    };

    Object.entries(fields).forEach(([key, value]) => {
      setValue(key as any, value);
    });

    setAvatarUrl(user?.avatar);
  }, [user, setValue]);

  // Handle form submission
  const onSubmit = async (data) => {
    try {
      if (!data.country || !data.state || !data.group || !data.matching ||
        !data.journey || !data.operatingTime || !data.workInternational) {
        return;
      }

      const profileData = {
        name: data.companyName,
        country: data.country.value,
        state: data.state.value,
        group: data.group.value,
        services: Array.isArray(data.services) ? data.services.map((item) => item.value) : [],
        matching: data.matching.value,
        journey: data.journey.value,
        membership: Array.isArray(data.membership) ? data.membership.map((item) => item.value) : [],
        operatingTime: data.operatingTime.value,
        workInternational: data.workInternational.value,
        about: data.about || "",
        avatar: data.avatar,
      };

      await updateProfileMutation.mutateAsync(profileData);
      await refreshUser();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update profile");
    }
  };

  // Handle file selection and validate file size
  const handleFileChange = (file) => {
    // Check if file size is within 2 MB
    if (file && file.size > 2 * 1024 * 1024) {
      setFileError("File size should be less than 2 MB");
    } else {
      setFileError("");
      setValue("avatar", file || null);
      trigger("avatar");
    }
  };

  const handleCountryChange = (selectedCountry) => {
    if (!selectedCountry) {
      setStates([]);
      setValue("state", null);
      return;
    }
    const statesList = State.getStatesOfCountry(selectedCountry.isoCode);
    setValue("state", null);
    setStates(statesList);
  };

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Profile Picture</label>
              <div className="flex md:flex-row flex-col gap-4">
                <div className="">
                  <ImageCropper
                    initialImage={avatarUrl}
                    onImageUploaded={(url) => {
                      setAvatarUrl(url);
                      setValue("avatar", url);
                    }}
                  />
                </div>
              </div>
              <Controller
                name="avatar"
                control={control}
                rules={{
                  required: "Profile picture is required",
                }}
                render={({ field: { onChange } }) => (
                  <>
                    <input
                      type="file"
                      accept="image/*"
                      id={fileId}
                      hidden
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        handleFileChange(file);
                        onChange(file);
                        trigger("avatar");
                      }}
                    />
                  </>
                )}
              />
              {fileError && <p className="text-sm text-coral-red font-sat">{fileError}</p>}
              {errors.avatar && <p className="text-sm text-coral-red font-sat">{`${errors.avatar.message}`}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* company name */}
            <div className="space-y-2">
              <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Company Name</label>
              <Input
                variant="outline"
                className="w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid"
                fieldType="text"
                name="companyName"
                placeholder="Company Name"
                {...register("companyName", {
                  required: "Company name is required",
                })}
              />
              {errors.companyName && (
                <p className="text-sm text-coral-red font-sat">{`${errors.companyName.message}`}</p>
              )}
            </div>

            {/* country */}
            <div className="space-y-2">
              <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Country</label>
              <Controller
                name="country"
                control={control}
                rules={{
                  required: "Country is required",
                }}
                render={({ field }) => (
                  <Select
                    {...field}
                    value={field.value}
                    options={usCanadaCountryOptions}
                    styles={reactSelectStyle}
                    placeholder="Select Country"
                    isSearchable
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
                      field.onChange(selectedOption);
                      handleCountryChange(selectedOption);
                    }}
                  />
                )}
              />
              {errors.country && <p className="text-sm text-coral-red font-sat">{`${errors.country.message}`}</p>}
            </div>
          </div>


          {/* state */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">State</label>
              <Controller
                name="state"
                control={control}
                rules={{
                  required: "State is required",
                }}
                render={({ field }) => (
                  <Select
                    {...field}
                    value={field.value}
                    options={states.map((item) => ({
                      value: item.name,
                      label: item.name,
                    }))}
                    styles={reactSelectStyle}
                    placeholder="Select State"
                    isSearchable
                  />
                )}
              />
              {errors.state && <p className="text-sm text-coral-red font-sat">{`${errors.state.message}`}</p>}
            </div>

            {/* group */}
            <div className="space-y-2">
              <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Assisted Groups</label>
              <Controller
                name="group"
                control={control}
                rules={{
                  required: "Assisted group is required",
                }}
                render={({ field }) => (
                  <Select
                    {...field}
                    value={field.value}
                    options={roleOptions}
                    styles={reactSelectStyle}
                    placeholder="Select an option"
                  />
                )}
              />
              {errors.group && <p className="text-sm text-coral-red font-sat">{`${errors.group.message}`}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* journey */}
            <div className="space-y-2">
              <label className="text-lg text-dark-teal font-medium">Average journey length</label>
              <Controller
                name="journey"
                control={control}
                rules={{
                  required: "Journey length is required",
                }}
                render={({ field }) => (
                  <Select
                    {...field}
                    value={field.value}
                    options={journeyOption}
                    styles={reactSelectStyle}
                    placeholder="Select an option"
                  />
                )}
              />

              {errors.journey && <p className="text-sm text-coral-red font-sat">{`${errors.journey.message}`}</p>}
            </div>

            {/* matching */}
            <div className="space-y-2">
              <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Average Surrogate Matching</label>
              <Controller
                name="matching"
                control={control}
                rules={{
                  required: "Matching time is required",
                }}
                render={({ field }) => (
                  <Select
                    {...field}
                    value={field.value}
                    options={matchingOption}
                    styles={reactSelectStyle}
                    placeholder="Select an option"
                  />
                )}
              />

              {errors.matching && (
                <p className="text-sm text-coral-red font-sat">{`${errors.matching.message}`}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* services */}
            <div className="space-y-2">
              <label className="text-lg text-dark-teal font-medium">Services</label>
              <Controller
                name="services"
                control={control}
                rules={{
                  required: "Service is required",
                }}
                render={({ field }) => (
                  <Select
                    {...field}
                    value={field.value}
                    options={serviceOption}
                    styles={reactSelectStyle}
                    placeholder="Select your services"
                    isMulti
                  />
                )}
              />

              {errors.services && (
                <p className="text-sm text-coral-red font-sat">{`${errors.services.message}`}</p>
              )}
            </div>

            {/* memberships */}
            <div className="space-y-2">
              <label className="text-lg text-dark-teal font-medium">
                Memberships & Affiliations   
              </label>

              <Controller
                name="membership"
                control={control}
                rules={{
                  required: "Membership is required",
                }}
                render={({ field }) => (
                  <Select
                    {...field}
                    value={field.value}
                    options={membershipOption}
                    styles={{
                      ...reactSelectStyle,
                      menuPortal: (base) => ({
                        ...base,
                        zIndex: 9999, // ensures dropdown appears above everything
                      }),
                      menu: (base) => ({
                        ...base,
                        maxHeight: "200px", // limits dropdown height
                        overflowY: "auto",  // makes dropdown scrollable
                      }),
                    }}
                    placeholder="Select your memberships"
                    isMulti
                    menuPortalTarget={document.body} // fixes clipping inside scroll container
                    menuPosition="fixed" // keeps position stable on scroll
                  />
                )}
              />

              {errors.membership && (
                <p className="text-sm text-coral-red font-sat">
                  {errors.membership.message}
                </p>
              )}
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* operating time */}
            <div className="space-y-2">
              <label className="text-lg text-dark-teal font-medium">
                How long has your agency been operating?
              </label>
              <Controller
                name="operatingTime"
                control={control}
                rules={{
                  required: "Operating time is required",
                }}
                render={({ field }) => (
                  <Select
                    {...field}
                    value={field.value}
                    options={operatingTimeOption}
                    styles={reactSelectStyle}
                    placeholder="Select an option"
                  />
                )}
              />

              {errors.operatingTime && (
                <p className="text-sm text-coral-red font-sat">{`${errors.operatingTime.message}`}</p>
              )}
            </div>

            {/* work international */}
            <div className="space-y-2">
              <label className="text-lg text-dark-teal font-medium">
                Do you work with international clients?
              </label>
              <Controller
                name="workInternational"
                control={control}
                rules={{
                  required: "International clients is required",
                }}
                render={({ field }) => (
                  <Select
                    {...field}
                    value={field.value}
                    options={whetherOption}
                    styles={reactSelectStyle}
                    placeholder="Select an option"
                  />
                )}
              />
              {errors.workInternational && (
                <p className="text-sm text-coral-red font-sat">{`${errors.workInternational.message}`}</p>
              )}
            </div>
          </div>

          {/* about */}
          <Textarea
            variant="outline"
            className="w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat  border-[#EAEAEA] border-solid"
            placeholder="Type your message..."
            {...register("about", {
              validate: (value) => {
                if (
                  value && (
                    urlRegex.test(value) ||
                    emailRegex.test(value) ||
                    phoneRegex.test(value) ||
                    atRegex.test(value)
                  )
                ) {
                  return "Please do not include personal contact information";
                }
                return true;
              },
            })}
          />
          {errors.about && <p className="text-sm text-coral-red font-sat">{`${errors.about.message}`}</p>}
          <Aleart1 msg="For your own safety, do not include personal contact information." />
          <Button disabled={isSubmitting} variant="danger" type="submit" className="font-medium font-sat flex justify-center items-center md:items-center w-full md:w-auto">
            {isSubmitting ? "SAVING..." : " SAVE CHANGES"}
          </Button>
        </div>
      </form>
    </div>
  );
}
