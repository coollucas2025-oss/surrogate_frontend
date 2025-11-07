"use client";

import Button from "@/components/ui/button";
import Select from "react-select";
import { cn, reactSelectStyle } from "@/lib/utils";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import useCompletePercent from "@/hooks/state/useCompletePercent";
import useProfileData from "@/hooks/state/useProfileData";
import {
  groupOption,
  journeyOption,
  matchingOption,
  membershipOption,
  serviceOption,
} from "@/data/data";

type Step2AgencyProps = {
  setStep: (step: number) => void;
};

export default function Step2Agency({ setStep }: Step2AgencyProps) {
  const { setPercent } = useCompletePercent();
  const { group, services, matching, journey, membership, setFields } = useProfileData();

  useEffect(() => {
    setPercent(70);
  }, [setPercent]);

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      group,
      services,
      matching,
      journey,
      membership,
    },
  });

  // submit
  const onSubmit = (data: any) => {
    setFields({
      group: data.group,
      services: data.services,
      matching: data.matching,
      journey: data.journey,
      membership: data.membership,
    });

    setStep(3);
  };

  return (
    <>
      <div className="space-y-8">
        <div className="space-y-2 text-center">
          <h4 className="font-cab text-[#002D40] text-[28px] font-bold leading-[120%] md:text-[40px] max-w-full">Tell Us About Your Services</h4>
          <p className="font-sat font-normal text-base leading-[150%] text-[#002D40]">What kind of services does your Agency provide?</p>
        </div>
        <div className="space-y-8 px-4 md:px-6 lg:px-10">
          <div className="flex flex-col gap-2">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="space-y-6">
                <div className="space-y-2 relative">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">
                    We assist the following groups
                  </p>
                  <Controller
                    name="group"
                    control={control}
                    rules={{
                      required: "Group is required",
                    }}
                    render={({ field }) => (
                      <Select
                        {...field}
                        options={groupOption}
                        styles={reactSelectStyle}
                        placeholder="Select an option"
                        menuPortalTarget={document.body}
                        menuPosition="fixed"
                        classNames={{
                          control: (state) => cn(state, errors.group && "!border-red-500"),
                        }}
                      />
                    )}
                  />
                  {errors.group && (
                    <p className="text-sm text-coral-red font-sat">{`${errors.group.message}`}</p>
                  )}
                </div>

                <div className="space-y-2 relative">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">Services</p>
                  <Controller
                    name="services"
                    control={control}
                    rules={{
                      required: "Service is required",
                    }}
                    render={({ field }) => (
                      <Select
                        {...field}
                        options={serviceOption}
                        styles={reactSelectStyle}
                        placeholder="Select your services"
                        menuPortalTarget={document.body}
                        menuPosition="fixed"
                        classNames={{
                          control: (state) => cn(state, errors.services && "!border-red-500"),
                        }}
                        isMulti
                      />
                    )}
                  />
                  {errors.services && (
                    <p className="text-sm text-coral-red font-sat">{`${errors.services.message}`}</p>
                  )}
                </div>

                <div className="space-y-2 relative">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">Average surrogate matching</p>
                  <Controller
                    name="matching"
                    control={control}
                    rules={{
                      required: "Matching time is required",
                    }}
                    render={({ field }) => (
                      <Select
                        {...field}
                        options={matchingOption}
                        styles={reactSelectStyle}
                        placeholder="Select an option"
                        menuPortalTarget={document.body}
                        menuPosition="fixed"
                        classNames={{
                          control: (state) => cn(state, errors.matching && "!border-red-500"),
                        }}
                      />
                    )}
                  />
                  {errors.matching && (
                    <p className="text-sm text-coral-red font-sat">{`${errors.matching.message}`}</p>
                  )}
                </div>

                <div className="space-y-2 relative">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">Average journey length</p>
                  <Controller
                    name="journey"
                    control={control}
                    rules={{
                      required: "Journey length is required",
                    }}
                    render={({ field }) => (
                      <Select
                        {...field}
                        options={journeyOption}
                        styles={reactSelectStyle}
                        placeholder="Select an option"
                        menuPortalTarget={document.body}
                        menuPosition="fixed"
                        classNames={{
                          control: (state) => cn(state, errors.journey && "!border-red-500"),
                        }}
                      />
                    )}
                  />
                  {errors.journey && (
                    <p className="text-sm text-coral-red font-sat">{`${errors.journey.message}`}</p>
                  )}
                </div>

                <div className="space-y-2 relative">
                  <p className="text-lg text-dark-teal font-medium font-sat leading-[150%]">Memberships & Affiliations</p>
                  <Controller
                    name="membership"
                    control={control}
                    rules={{
                      required: "Membership is required",
                    }}
                    render={({ field }) => (
                      <Select
                        {...field}
                        options={membershipOption}
                        styles={{
                          ...reactSelectStyle,
                          menuPortal: (base) => ({
                            ...base,
                            zIndex: 9999, // keeps dropdown above modals/containers
                          }),
                          menu: (base) => ({
                            ...base,
                            maxHeight: "135px", // limit height of dropdown
                            overflowY: "hidden",  // make dropdown scrollable
                          }),
                        }}
                        placeholder="Select your memberships"
                        menuPortalTarget={document.body}
                        menuPosition="fixed"
                        classNames={{
                          control: (state) =>
                            cn(state, errors.membership && "border-coral-red"),
                        }}
                        isMulti
                      />
                    )}
                  />

                  {errors.membership && (
                    <p className="text-sm text-coral-red font-sat">{`${errors.membership.message}`}</p>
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
