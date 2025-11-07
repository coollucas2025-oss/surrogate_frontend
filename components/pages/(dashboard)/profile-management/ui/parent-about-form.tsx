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
import { allCountryOptions, relationshipMap, relationshipOptions } from "@/data/data";
import { useAuth } from "@/app/authProvider";
import { useUpdateProfile } from "@/api";
import { toast } from "sonner";

export default function ParentAboutForm() {
  const { user, refreshUser } = useAuth();
  const [states, setStates] = useState([]);
  const [fileError, setFileError] = useState("");
  const updateProfileMutation = useUpdateProfile();
  const [avatarUrl, setAvatarUrl] = useState(user.avatar);

  const fileId = useId();

  const {
    control,
    handleSubmit,
    register,
    trigger,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm();

  // Set default values for form fields
  useEffect(() => {
    const defaultCountry = allCountryOptions.find(
      (item) => item.value === user.country
    );

    const defaultState = State.getStatesOfCountry(defaultCountry?.isoCode).find(
      (item) => item.name === user.state
    );

    setStates(State.getStatesOfCountry(defaultCountry?.isoCode));

    const fields = {
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      country: defaultCountry
        ? {
          value: defaultCountry.value,
          label: defaultCountry.label,
          isoCode: defaultCountry.isoCode,
        }
        : "",
      state: defaultState
        ? {
          value: defaultState.name,
          label: defaultState.name,
        }
        : "",
      relationshipStatus: user.relationshipStatus
        ? {
          value: user.relationshipStatus,
          label: relationshipMap[user.relationshipStatus],
        }
        : "",
      hasChildren:
        user.hasChildren !== null
          ? {
            value: user.hasChildren,
            label: user.hasChildren ? "Yes" : "No",
          }
          : "",
      travelWillingness:
        user.travelWillingness !== null
          ? {
            value: user.travelWillingness,
            label: user.travelWillingness ? "Yes" : "No",
          }
          : "",
      about: user.about || "",
      avatar: user.avatar || null,
    };

    Object.entries(fields).forEach(([key, value]) => setValue(key, value));
  }, [user, setValue]);

  // Handle form submission
  const onSubmit = async (data) => {
    try {
      const profileData = {
        firstName: data.firstName,
        lastName: data.lastName,
        country: data.country.value,
        state: data.state.value,
        relationshipStatus: data.relationshipStatus.value,
        hasChildren: data.hasChildren.value,
        travelWillingness: data.travelWillingness.value,
        about: data.about,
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
    if (file.size > 2 * 1024 * 1024) {
      setFileError("File size should be less than 2 MB");
    } else {
      setFileError("");
      setValue("avatar", file);
      trigger("avatar");
    }
  };

  const handleCountryChange = (selectedCountry) => {
    const statesList = State.getStatesOfCountry(selectedCountry.isoCode);
    setValue("state", "");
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
                        const file = e.target.files[0];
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">First Name</label>
              <Input
                variant="outline"
                className="w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid"
                fieldType="text"
                name="firstName"
                placeholder="John"
                {...register("firstName", {
                  required: "First Name is required",
                })}
              />
              {errors.firstName && (
                <p className="text-sm text-coral-red font-sat">{`${errors.firstName.message}`}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Last Name</label>
              <Input
                variant="outline"
                className="w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid"
                fieldType="text"
                name="lastName"
                placeholder="Doe"
                {...register("lastName", {
                  required: "First Name is required",
                })}
              />
              {errors.lastName && (
                <p className="text-sm text-coral-red font-sat">{`${errors.lastName.message}`}</p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                    options={allCountryOptions}
                    styles={{
                      ...reactSelectStyle,
                      placeholder: (base) => ({
                        ...base,
                        color: "#9CA3AF",
                        fontWeight: "500",
                      }),
                    }}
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
                    options={states.map((item) => ({
                      value: item.name,
                      label: item.name,
                    }))}
                    styles={{
                      ...reactSelectStyle,
                      placeholder: (base) => ({
                        ...base,
                        color: "#9CA3AF",
                        fontWeight: "500",
                      }),
                    }}
                    placeholder="Select State"
                    isSearchable
                  />
                )}
              />
              {errors.state && <p className="text-sm text-coral-red font-sat">{`${errors.state.message}`}</p>}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">
                What is your relationship status?
              </label>
              <Controller
                name="relationshipStatus"
                control={control}
                rules={{
                  required: "Relationship status is required",
                }}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={relationshipOptions}
                    styles={{
                      ...reactSelectStyle,
                      placeholder: (base) => ({
                        ...base,
                        color: "#9CA3AF",
                        fontWeight: "500",
                      }),
                    }}
                    placeholder="Select Relationship Status"
                    isSearchable
                  />
                )}
              />
              {errors.relationshipStatus && (
                <p className="text-sm text-coral-red font-sat">{`${errors.relationshipStatus.message}`}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Do you have children?</label>
              <Controller
                name="hasChildren"
                control={control}
                rules={{
                  required: "Children status is required",
                }}
                render={({ field }) => (
                  <Select
                    {...field}
                    styles={{
                      ...reactSelectStyle,
                      placeholder: (base) => ({
                        ...base,
                        color: "#9CA3AF",
                        fontWeight: "500",
                      }),
                    }}
                    options={[
                      {
                        label: "Yes",
                        value: true,
                      },
                      {
                        label: "No",
                        value: false,
                      },
                    ]}
                    placeholder="Select Children Status"
                    isSearchable
                  />
                )}
              />
              {errors.hasChildren && (
                <p className="text-sm text-coral-red font-sat">{`${errors.hasChildren.message}`}</p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-base md:text-lgmd:text-lg text-dark-teal font-medium font-sat leading-[150%]">Are you willing to travel?</label>
              <Controller
                name="travelWillingness"
                control={control}
                rules={{
                  required: "Travel status is required",
                }}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={[
                      {
                        label: "Yes",
                        value: true,
                      },
                      {
                        label: "No",
                        value: false,
                      },
                    ]}
                    styles={reactSelectStyle}
                    placeholder="Select Travel Status"
                    isSearchable
                  />
                )}
              />
              {errors.travelWillingness && (
                <p className="text-sm text-coral-red font-sat">{`${errors.travelWillingness.message}`}</p>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">About</label>
            <Textarea
              variant="outline"
              className="w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat resize-none border-[#EAEAEA] border-solid"
              placeholder="Type your message..."
              {...register("about", {
                validate: (value) => {
                  if (
                    urlRegex.test(value) ||
                    emailRegex.test(value) ||
                    phoneRegex.test(value) ||
                    atRegex.test(value)
                  ) {
                    return "Please do not include personal contact information";
                  }
                },
              })}
            />
            {errors.about && <p className="text-sm text-coral-red font-sat">{`${errors.about.message}`}</p>}
          </div>
          <Aleart1

            msg="For your own safety, do not include personal contact
                            information."
          />
          <Button disabled={isSubmitting} variant="danger" type="submit" className="font-sat font-medium flex justify-center items-center md:items-center w-full md:w-auto">
            {isSubmitting ? "SAVING..." : " SAVE CHANGES"}
          </Button>
        </div>
      </form>
    </div>
  );
}
