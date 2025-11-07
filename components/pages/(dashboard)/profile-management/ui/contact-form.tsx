"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import Aleart2 from "@/components/common/alerts/aleart-2";
import useMembership from "@/hooks/state/useMembership";
import { useAuth } from "@/app/authProvider";
import { useUpdateProfile } from "@/api";
import { useRouter } from "next/navigation";
import { FiCheck, FiX } from "react-icons/fi";
import { FiInfo } from "react-icons/fi";

// Phone number formatting function
const formatPhoneNumber = (value: string): string => {
  if (!value) return value;
  const phoneNumber = value.replace(/[^\d]/g, "");
  const phoneNumberLength = phoneNumber.length;

  if (phoneNumberLength < 4) return phoneNumber;
  if (phoneNumberLength < 7) {
    return `${phoneNumber.slice(0, 3)}-${phoneNumber.slice(3)}`;
  }
  return `${phoneNumber.slice(0, 3)}-${phoneNumber.slice(
    3,
    6
  )}-${phoneNumber.slice(6, 10)}`;
};

export default function ContactForm() {
  const { user } = useAuth();
  const { isPremium } = useMembership();
  const router = useRouter();
  const updateProfileMutation = useUpdateProfile();
  const [showEmailTooltip, setShowEmailTooltip] = useState(false);
  const [isValidEmail, setIsValidEmail] = useState(false);
  const [isValidPhone, setIsValidPhone] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onChange", // Enable real-time validation
  });

  // Watch form fields for real-time validation
  const emailValue = watch("contactEmail");
  const phoneValue = watch("phone");

  useEffect(() => {
    const fields = {
      contactEmail: user.contactEmail,
      phone: user.phone,
      facebook: user.facebook,
      instagram: user.instagram,
      website: user.website,
    };

    for (const [key, value] of Object.entries(fields)) {
      setValue(key, value);
    }
  }, [user, setValue]);

  // Real-time email validation
  useEffect(() => {
    if (emailValue) {
      const isValid = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(emailValue);
      setIsValidEmail(isValid);
    }
  }, [emailValue]);

  // Real-time phone validation
  useEffect(() => {
    if (phoneValue) {
      const cleanPhone = phoneValue.replace(/[^\d]/g, "");
      setIsValidPhone(cleanPhone.length >= 10 && cleanPhone.length <= 15);
    }
  }, [phoneValue]);

  // Handle phone number formatting
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setValue("phone", formatted);
  };

  // Handle form submission
  const onSubmit = async (data) => {
    if (!isPremium) {
      router.push(`/memberships/${user?.role.toLowerCase()}`);
      return;
    }

    try {
      const profileData = {
        contactEmail: data.contactEmail,
        phone: data.phone?.replace(/[^\d]/g, ""), // Strip formatting before sending
        facebook: data.facebook,
        instagram: data.instagram,
        website: data.website,
      };

      await updateProfileMutation.mutateAsync(profileData);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      <div className="space-y-10">
        {/* alert message start */}
        {!isPremium && (
          <Aleart2
            title="Do you want to add your contact details to your profile?"
            message="Upgrade to Premium now to share your contact information!"
          />
        )}

        {/* alert message end */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2 relative">
                <div className="flex items-center justify-between">
                  <p className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Email</p>
                  <button
                    type="button"
                    className="text-gray-500 hover:text-gray-700"
                    onMouseEnter={() => setShowEmailTooltip(true)}
                    onMouseLeave={() => setShowEmailTooltip(false)}
                  >
                    <FiInfo className="w-5 h-5" />
                  </button>
                </div>
                {showEmailTooltip && (
                  <div className="absolute -top-12 right-0 bg-gray-800 text-white p-2 rounded text-sm z-10">
                    Enter a valid email like name@example.com
                  </div>
                )}
                <div className="relative">
                  <Input
                    variant="outline"
                    className="w-full pr-10 rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid"
                    fieldType="email"
                    maxLength={40}
                    placeholder="name@example.com"
                    {...register("contactEmail", {
                      required: "Contact email is required",
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: "Please enter a valid email address",
                      },
                    })}
                  />
                  {emailValue && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {isValidEmail ? (
                        <FiCheck className="text-green-500 w-5 h-5" />
                      ) : (
                        <FiX className="text-coral-red w-5 h-5" />
                      )}
                    </div>
                  )}
                </div>
                {errors.contactEmail && <p className="text-sm text-coral-red font-sat">{`${errors.contactEmail.message}`}</p>}
              </div>

              <div className="space-y-2">
                <p className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Phone</p>
                <div className="relative">
                  <Input
                    variant="outline"
                    className="pr-10 w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid"
                    fieldType="tel"
                    placeholder="123-456-7890"
                    {...register("phone", {
                      required: "Phone number is required",
                      onChange: (e) => handlePhoneChange(e),
                      validate: (value) => {
                        const digitsOnly = value.replace(/[^\d]/g, "");
                        if (digitsOnly.length < 10) return "Phone number must be at least 10 digits";
                        if (digitsOnly.length > 15) return "Phone number cannot exceed 15 digits";
                        return true;
                      },
                    })}
                  />
                  {phoneValue && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {isValidPhone ? (
                        <FiCheck className="text-green-500 w-5 h-5" />
                      ) : (
                        <FiX className="text-coral-red w-5 h-5" />
                      )}
                    </div>
                  )}
                </div>
                {errors.phone && <p className="text-sm text-coral-red font-sat">{`${errors.phone.message}`}</p>}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <p className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Facebook</p>
                <Input
                  variant="outline"
                  className="w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid"
                  fieldType="text"
                  placeholder="https://"
                  {...register("facebook", {
                    pattern: {
                      value: /^(https?:\/\/)?(www\.)?facebook\.com\/[a-zA-Z0-9(.?)?]/,
                      message: "Please enter a valid Facebook link",
                    },
                  })}
                />
                {errors.facebook && (
                  <p className="text-sm text-coral-red font-sat">{`${errors.facebook.message}`}</p>
                )}
              </div>
              <div className="space-y-2">
                <p className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Instagram</p>

                <Input
                  variant="outline"
                  className="w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid"
                  fieldType="text"
                  placeholder="https://"
                  {...register("instagram", {
                    pattern: {
                      value: /^(https?:\/\/)?(www\.)?instagram\.com\/[a-zA-Z0-9._-]+\/?$/,
                      message: "Please enter a valid Instagram link",
                    },
                  })}
                />
                {errors.instagram && (
                  <p className="text-sm text-coral-red font-sat">{`${errors.instagram.message}`}</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <p className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Website</p>
                <Input
                  variant="outline"
                  className="w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid"
                  fieldType="url"
                  placeholder="https://"
                  {...register("website", {
                    pattern: {
                      value:
                        /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/[a-zA-Z0-9._~:/?#[\]@!$&'()*+,;=-]*)?$/,
                      message: "Please enter a valid website link",
                    },
                  })}
                />
                {errors.website && (
                  <p className="text-sm text-coral-red font-sat">{`${errors.website.message}`}</p>
                )}
              </div>
            </div>
            <Button disabled={isSubmitting} variant="danger" type="submit" className="font-medium font-sat flex justify-center items-center md:items-center w-full md:w-auto">
              {isSubmitting
                ? "SAVING..."
                : isPremium
                  ? "SAVE CHANGES"
                  : "UPGRADE TO PREMIUM"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
