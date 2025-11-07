"use client";

import { toast } from "sonner";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { IoMdTrash } from "react-icons/io";
import { useAuth } from "@/app/authProvider";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import DeleteModal from "@/components/common/modals/delete-modal";
import useModal from "@/hooks/state/useModal";
import { api } from "@/utils/api";

export default function SecuritySettingPanel() {
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const { setDelete } = useModal();
  const { user, logout } = useAuth();
  const disablePasswordChange = user?.providerId !== null;
  console.log("user", user.providerId);
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const router = useRouter();

  // Handle form submission
  const onSubmit = async (data) => {
    try {
      setIsChangingPassword(true);
      const res = await api.users.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });

      const result = res.data;

      if (!res.data) {
        return toast.error(result.message);
      }

      toast.success(result.message);
      reset();
    } catch (error) {
      console.log(error);
      toast.error(error.response.data.message);
    } finally {
      setIsChangingPassword(false);
    }
  };
  // delete account
  const deleteAccount = async () => {
    try {
      const res = await api.users.deleteAccount();
      const result = res.data;
      if (!res.data) {
        return toast.error(result.message);
      }
      await logout();
      router.push("/register");
      toast.success(result.message);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      {" "}
      {disablePasswordChange ? (
        <div className="text-coral-red text-center font-normal text-base md:text-lg mb-8 font-sat">
          You cannot change your password because you signed up with Google. Please change your
          password through that service.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-[1fr_200px] lg:grid-cols-2 pb-10">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Current Password</p>
                <Input
                  variant="outline"
                  fieldType="password"
                  disabled={disablePasswordChange}
                  className="w-full  rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid"
                  {...register("currentPassword", {
                    required: "Current password is required",
                  })}
                />
                {errors.currentPassword && (
                  <p className="text-coral-red font-sat font-normal">{`${errors.currentPassword.message}`}</p>
                )}
              </div>
              <div className="space-y-2">
                <p className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">New Password</p>
                <Input
                  variant="outline"
                  fieldType="password"
                  disabled={disablePasswordChange}
                  className="w-full  rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid"
                  {...register("newPassword", {
                    required: "New password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters long",
                    },
                  })}
                />
                {errors.newPassword && (
                  <p className="text-coral-red font-sat font-normal">{`${errors.newPassword.message}`}</p>
                )}
              </div>
              <div className="space-y-2">
                <p className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Confirm Password</p>
                <Input
                  variant="outline"
                  fieldType="password"
                  disabled={disablePasswordChange}
                  className="w-full  rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid"
                  {...register("confirmPassword", {
                    required: "Confirm password is required",
                    validate: (value) => value === watch("newPassword") || "Passwords do not match",
                  })}
                />
                {errors.confirmPassword && (
                  <p className="text-coral-red font-sat font-normal">{`${errors.confirmPassword.message}`}</p>
                )}
              </div>
              <Button
                disabled={disablePasswordChange || isSubmitting}
                variant="danger-outline"
                className="px-6 font-medium font-sat flex justify-center items-center md:items-center w-full md:w-auto"
                aria-label="ui-save-changes"
              >
                {isChangingPassword ? "PASSWORD CHANGING..." : "SAVE CHANGES"}
              </Button>
            </div>
          </form>
        </div>
      )}
      <div className="space-y-4 pt-10 border-t -mx-10 px-[39px]">
        <h6 className="text-base md:text-lg text-dark-teal font-bold font-sat leading-[150%]">Delete My Account</h6>
        <Button
          variant="danger-outline"
          onClick={() => setDelete(true)}
          className="px-6  gap-2 font-sat font-medium flex justify-center items-center md:items-center w-full md:w-auto"
          aria-label="ui-delete-account"
        >
          <IoMdTrash /> DELETE ACCOUNT
        </Button>
      </div>
      <DeleteModal onClick={deleteAccount} isLoading={false} />
    </>
  );
}
