"use client";

import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAuth } from "@/app/authProvider";
import { useQueryClient } from "@tanstack/react-query";
import { USER_QUERY_KEY } from "@/api";
import { useState } from "react";
import EmailVerificationModal from "@/components/ui/email-verification-modal";
import GoogleLoginModal from "@/components/ui/google-login-modal";

export default function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    getValues,
  } = useForm();

  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [showGoogleLoginModal, setShowGoogleLoginModal] = useState(false);

  const { login } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  // Handle form submission
  const onSubmit = async (credentials) => {
    try {
      // Use the login method from auth context which now uses React Query
      await login(credentials);

      // Navigate to dashboard
      router.push("/dashboard");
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

  // Handle OAuth login (prepare queryClient)
  const handleOAuthLogin = async () => {
    // Reset any existing user data in the cache before OAuth login
    queryClient.setQueryData([USER_QUERY_KEY], null);
  };

  return (
    <div className="space-y-4 xs:space-y-6 sm:space-y-8 lg:space-y-10 w-full">
      {showVerificationModal && (
        <EmailVerificationModal
          email={getValues("email")}
          onClose={() => setShowVerificationModal(false)}
        />
      )}
      {showGoogleLoginModal && <GoogleLoginModal onClose={() => setShowGoogleLoginModal(false)} />}
      <div className="space-y-2 xs:space-y-3 sm:space-y-4">
        <h4 className="text-[#002D40] font-cab text-[28px] md:text-[40px] leading-[120%] font-bold">Login to your account</h4>
      </div>
      <div className="space-y-2 xs:space-y-3">
        <a
          href={`${process.env.NEXT_PUBLIC_API_URL}/auth/google`}
          className="text-sm font-medium text-dark-teal flex items-center gap-[10px] py-3 border border-dark-gray w-full justify-center rounded-md font-sat hover:bg-dark-gray transition-colors duration-500"
          onClick={handleOAuthLogin}
          aria-label="Continue with Google login"
        >
          <Image height={24} width={24} src="/images/icons/google-icon.svg" alt="icon" />
          Continue with Google
        </a>
      </div>
      <div className="flex items-center gap-4 xs:gap-9 font-sat">
        <div className="h-[1px] w-full bg-dark-gray" />
        <p className="text-dark-gray font-sat">or</p>
        <div className="h-[1px] w-full bg-dark-gray" />
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-6 xs:space-y-10">
          <div className="space-y-6">
            <div className="text-start space-y-2">
              <Input
                variant="outline"
                fieldType="email"
                type="email"
                placeholder="Enter email address"
                {...register("email", {
                  required: "Email is required",
                  setValueAs: (value) => value?.toLowerCase(),
                })}
                className={cn(
                  "w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid",
                  errors.email ? "border-red-500" : "border-gray-300"
                )}
              />
              {errors.email && <p className="text-coral-red text-sm font-sat">{`${errors.email.message}`}</p>}
            </div>
            <div className="text-start space-y-2">
              <Input
                variant="outline"
                fieldType="password"
                placeholder="Enter password"
                {...register("password", {
                  required: "Password is required",
                })}
                className={cn(
                  "w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid",
                  errors.password ? "border-red-500" : "border-gray-300"
                )}

              />
              {errors.password && (
                <p className="text-coral-red text-sm">{`${errors.password.message}`}</p>
              )}
            </div>
          </div>
          <div className="space-y-3">
            <Button disabled={isSubmitting} variant="danger" className="w-full shadow-md font-sat font-medium" aria-label="Login to account">
              {isSubmitting ? "CHECKING..." : "LOGIN"}
            </Button>
            <p className="text-[15px] text-dark-teal leading-[150%] font-medium font-sat">
              By continuing you agree to our{" "}
              <Link className="text-coral-red underline" href="/terms">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link className="text-coral-red underline" href="/privacy">
                Privacy policy
              </Link>
            </p>
          </div>
        </div>
      </form>
      <div className="flex flex-col gap-2 mt-2">
        <p className="text-coral-red leading-[150%]">
          <Link href="/forgot-password" className="underline font-sat leading-[150%] font-semibold text-base">
            Forgot Password?
          </Link>
        </p> 
        <p className="text-coral-red leading-[150%] font-sat font-normal text-base">
          Don&apos;t have an account ?{" "}
          <Link href="/register" className="font-semibold underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
