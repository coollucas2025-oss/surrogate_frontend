"use client";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import axios from "axios";
import { useState, useEffect } from "react";

export default function ResetPasswordForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm();

  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const router = useRouter();
  const [resetSuccess, setResetSuccess] = useState(false);
  const [tokenValidated, setTokenValidated] = useState(false);
  const [tokenInvalid, setTokenInvalid] = useState(false);
  const [loading, setLoading] = useState(true);

  // Watch the password to validate confirmation
  const password = watch("password", "");

  // Validate the token when component mounts
  useEffect(() => {
    async function validateToken() {
      if (!token) {
        setTokenInvalid(true);
        setLoading(false);
        return;
      }

      try {
        // Call API to validate token
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/validate-reset-token/${token}`
        );

        if (response.data.valid) {
          setTokenValidated(true);
        } else {
          setTokenInvalid(true);
        }
      } catch (error) {
        console.error("Token validation error:", error);
        setTokenInvalid(true);
      } finally {
        setLoading(false);
      }
    }

    validateToken();
  }, [token]);

  // Handle form submission
  const onSubmit = async (data) => {
    try {
      if (!token) {
        toast.error("Invalid or missing reset token");
        return;
      }

      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/reset-password`, {
        token: token,
        password: data.password,
      });

      setResetSuccess(true);
      toast.success("Password has been reset successfully!");
    } catch (error) {
      console.error("Password reset error:", error);

      // Extract error message from response if available
      const errorMessage =
        error.response?.data?.message ||
        "Failed to reset password. The link may be expired or invalid.";

      toast.error(errorMessage);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="text-center space-y-6">
        <div className="-space-y-[2px]">
          <h3 className="mb-2 xs:mb-3 sm:mb-1 text-[#002D40] font-cab text-[28px] md:text-[40px] leading-[120%] font-bold">Verifying Reset Link</h3>
        </div>
        <p className="text-lg text-dark-teal text-center md:text-center font-sat leading-[150%] font-normal">Please wait while we verify your password reset link...</p>
        <div className="flex justify-center pt-4">
          <div className="animate-spin h-8 w-8 border-4 border-coral-red rounded-full border-t-transparent"></div>
        </div>
      </div>
    );
  }

  // Success state
  if (resetSuccess) {
    return (
      <div className="text-center space-y-6">
        <div className="-space-y-[2px]">
          <h3 className="mb-2 xs:mb-3 sm:mb-1 text-[#002D40] font-cab text-[28px] md:text-[40px] leading-[120%] font-bold">
            Password Reset Complete
          </h3>
        </div>
        <p className="text-lg text-dark-teal text-center md:text-center font-sat leading-[150%] font-normal">
          Your password has been reset successfully. You can now use your new password to log in.
        </p>
        <div className="pt-4">
          <Button
            variant="danger"
            className="w-full shadow-md font-sat font-medium"
            aria-label="Go to login"
            onClick={() => router.push("/login")}
          >
            GO TO LOGIN
          </Button>
        </div>
      </div>
    );
  }

  // Invalid token state
  if (tokenInvalid) {
    return (
      <div className="text-center space-y-6">
        <div className="-space-y-[2px]">
          <h3 className="mb-2 xs:mb-3 sm:mb-1 text-[#002D40] font-cab text-[28px] md:text-[40px] leading-[120%] font-bold">Invalid Reset Link</h3>
        </div>
        <p className="text-lg text-dark-teal text-center md:text-center font-sat leading-[150%] font-normal">
          The password reset link is invalid or has expired. Please request a new password reset
          link.
        </p>
        <div className="pt-4">
          <Button
            variant="danger"
            className="w-full shadow-md font-sat font-medium"
            onClick={() => router.push("/forgot-password")}
            aria-label="Request new password reset link"
          >
            REQUEST NEW LINK
          </Button>
        </div>
      </div>
    );
  }

  // Token validated and ready to reset password
  return (
    <>
      <div className="space-y-[2px] ">
        <h3 className="mb-2 xs:mb-3 sm:mb-1 text-[#002D40] font-cab text-[28px] md:text-[40px] leading-[120%] font-bold">Reset Your Password</h3>
        <p className="text-lg text-dark-teal text-center md:text-center font-sat leading-[150%] font-normal"
        >Enter a new password for your account.</p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-5">
        <div className="space-y-6">
          <div className="text-start space-y-2">
            <Input
              variant="outline"
              fieldType="password"
              placeholder="New password"
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 6,
                  message: "Password must be at least 6 characters long",
                },
              })}
              className={cn(
                "w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid",
                errors.password ? "border-coral-red" : "border-gray-300"
              )}
            />
            {errors.password && (
              <p className="text-coral-red text-sm font-sat">{`${errors.password.message}`}</p>
            )}
          </div>
          <div className="text-start space-y-2">
            <Input
              variant="outline"
              fieldType="password"
              placeholder="Confirm new password"
              {...register("confirmPassword", {
                required: "Please confirm your password",
                validate: (value) => value === password || "Passwords do not match",
              })}
              className={cn(
                "w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid",
                errors.confirmPassword ? "border-coral-red" : "border-gray-300"
              )}
            />
            {errors.confirmPassword && (
              <p className="text-coral-red text-sm font-sat">{`${errors.confirmPassword.message}`}</p>
            )}
          </div>
          <div className="space-y-2">
            <Button disabled={isSubmitting} variant="danger"
              aria-label="Reset password"
              className="w-full shadow-md font-sat font-medium">
              {isSubmitting ? "RESETTING..." : "RESET PASSWORD"}
            </Button>
          </div>
        </div>
      </form>
      <p className="text-coral-red leading-[150%] font-sat font-normal text-base mt-3">
        <Link href="/login" className="font-bold underline">
          Back to Login
        </Link>
      </p>
    </>
  );
}
