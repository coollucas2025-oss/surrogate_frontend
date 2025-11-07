"use client";

import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import useToggle from "@/hooks/state/useToggle";
import { cn } from "@/lib/utils";
import { Dialog, DialogPanel } from "@headlessui/react";
import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { USER_QUERY_KEY } from "@/api/user";
import { useAuth } from "@/app/authProvider";
import { useState } from "react";
import EmailVerificationModal from "@/components/ui/email-verification-modal";
import GoogleLoginModal from "@/components/ui/google-login-modal";
import { useRouter } from "next/navigation";

export default function LoginModal() {
  const { isModalOpen, toggleModal } = useToggle();
  const queryClient = useQueryClient();
  const { login } = useAuth();
  const router = useRouter();
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [showGoogleLoginModal, setShowGoogleLoginModal] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    getValues,
  } = useForm();

  const onSubmit = async (credentials) => {
    try {
      // Use the login method from auth context which now uses React Query
      await login(credentials);

      // Close the modal after successful login
      toggleModal(false);
      reset();
      router.push("/dashboard");

      // No redirect - user stays on the current page
    } catch (error) {
      console.error("Login error:", error);

      // Check if the error is about Google login
      if (error.message && error.message.includes("registered with Google")) {
        setShowGoogleLoginModal(true);
      }
      // Check if the error is about email verification
      else if (error.message && error.message.includes("verify your email")) {
        setShowVerificationModal(true);
      } else {
        toast.error(error.message || "Login failed. Please check your credentials.");
      }

      // Only reset form for non-verification errors
      if (
        !error.message ||
        (!error.message.includes("verify your email") &&
          !error.message.includes("registered with Google"))
      ) {
        reset();
      }
    }
  };

  const handleOAuthLogin = async () => {
    // Reset any existing user data in the cache before OAuth login
    queryClient.setQueryData([USER_QUERY_KEY], null);
  };

  return (
    <>
      <Dialog open={isModalOpen} onClose={() => toggleModal(false)} className="relative z-50 ">
        <div className="fixed inset-0 flex w-screen items-center justify-center p-4 bg-black bg-opacity-50">
          <DialogPanel className="w-[465px] space-y-4 rounded-lg bg-white p-10">
            {showVerificationModal && (
              <EmailVerificationModal
                email={getValues("email")}
                onClose={() => setShowVerificationModal(false)}
              />
            )}
            {showGoogleLoginModal && <GoogleLoginModal onClose={() => setShowGoogleLoginModal(false)} />}
            <div className="space-y-6">
              <div className="h-14 w-14 rounded-xl bg-[#EAECF0] grid place-items-center mx-auto">
                <Image height={36} width={36} src="/images/icons/icon-31.svg" alt="icon" />
              </div>
              <div className="text-center space-y-2">
                <h6 className="text-xl md:text-2xl font-cab text-dark-teal leading-[120%]">Member-Only Access</h6>
                <p className="font-sat text-lg fonr-normal leading-[150%]">Please log in to enjoy exclusive features!</p>
              </div>
              <div className="space-y-3">
                <a
                  onClick={handleOAuthLogin}
                  href={`${process.env.NEXT_PUBLIC_API_URL}/auth/google`}
                  aria-label="Continue with Google"
                  className="font-medium text-dark-teal font-sat text-sm md:text-base flex items-center gap-[10px] py-3 border border-dark-gray w-full justify-center rounded-md hover:bg-dark-gray transition-colors duration-300"
                >
                  <Image height={24} width={24} src="/images/icons/google-icon.svg" alt="icon" />
                  Continue with Google
                </a>
              </div>
              <div className="flex items-center gap-8">
                <div className="h-[1px] w-full bg-dark-gray" />
                <p className="text-dark-gray font-sat">or</p>
                <div className="h-[1px] w-full bg-dark-gray" />
              </div>
              <div className="space-y-4">
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="space-y-6">
                    <div className="text-start">
                      <Input
                        variant="outline"
                        fieldType="email"
                        type="email"
                        placeholder="Enter email address"
                        {...register("email", {
                          required: "Email is required",
                          setValueAs: (value) => value?.toLowerCase()
                        })}
                        className={cn(
                          "w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid",
                          errors.email ? "border-coral-red" : "border-gray-300"
                        )}
                      />
                      {errors.email && <p className="text-coral-red text-sm font-sat">{`${errors.email.message}`}</p>}
                    </div>
                    <div className="text-start">
                      <Input
                        variant="outline"
                        placeholder="Enter password"
                        {...register("password", {
                          required: "Password is required",
                        })}
                        className={cn(
                          "w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid",
                          errors.password ? "border-coral-red" : "border-gray-300"
                        )}
                        fieldType="password"
                      />
                      {errors.password && (
                        <p className="text-coral-red text-sm">{`${errors.password.message}`}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Button
                        disabled={isSubmitting}
                        className="w-full shadow-md font-sat font-medium"
                        variant="primary"
                      >
                        {isSubmitting ? "AUTHENTICATING..." : "LOG IN"}
                      </Button>
                    </div>
                  </div>
                </form>
                <p className="text-center text-coral-red leading-[150%] font-sat font-normal text-base">
                  Don&apos;t have an account?&nbsp;
                  <Link
                    href="/register"
                    className="font-bold underline"
                    onClick={() => toggleModal(false)}
                  >
                    Register
                  </Link>
                </p>
              </div>
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  );
}
