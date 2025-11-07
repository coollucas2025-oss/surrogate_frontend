"use client";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import axios from "axios";
import { useState } from "react";

export default function ForgotPasswordForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm();

  const [emailSent, setEmailSent] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);

  // Handle form submission
  const onSubmit = async (data) => {
    try {
      // Clear rate limit status if it was previously set
      if (rateLimited) {
        setRateLimited(false);
      }

      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/forgot-password`, {
        email: data.email
      });

      // Set email sent status to true to show success message
      setEmailSent(true);
      toast.success("Reset link sent! Please check your email.");
      reset();
    } catch (error) {
      console.error("Forgot password error:", error);

      // Handle rate limiting
      if (error.response?.status === 429) {
        setRateLimited(true);
        toast.error("Too many password reset requests. Please wait before trying again.");
        return;
      }

      // Extract error message if available
      const errorMessage = error.response?.data?.message || "Failed to send reset link. Please try again.";
      toast.error(errorMessage);
    }
  };

  // Display rate limit message
  if (rateLimited) {
    return (
      <div className="text-center space-y-6">
        <div className="-space-y-[2px]">
          <h3 className="text-dark-teal">Too Many Requests</h3>
        </div>
        <p className="text-dark-gray">
          You&apos;ve made too many password reset requests. To protect your account,
          please wait for a while before trying again.
        </p>
        <div className="pt-4">
          <Link href="/login" className="text-coral-red underline font-bold">
            Return to Login
          </Link>
        </div>
      </div>
    );
  }

  // Display success message when email is sent
  if (emailSent) {
    return (
      <div className="text-center space-y-4">
        <div className="-space-y-[2px]">
          <h3 className="mb-2 xs:mb-3 sm:mb-4 text-[#002D40] font-cab text-[28px] md:text-[40px] leading-[120%] font-bold">Password Reset Email Sent</h3>
        </div>
        <p className="text-lg text-dark-teal text-center md:text-center font-sat leading-[150%] font-normal">
          We&apos;ve sent a password reset link to your email address.
          Please check your inbox and follow the instructions to reset your password.
        </p>
        <p className="text-lg text-dark-teal text-center md:text-center font-sat leading-[150%] font-normal">
          If you don&apos;t see it within a few minutes, check your spam folder or
          <button
            className="text-coral-red font-medium ml-1 underline"
            onClick={() => setEmailSent(false)}
            aria-label="Try sending password reset email again"
          >
            try again
          </button>.
        </p>
        <div className="pt-4">
          <Link href="/login" className="underline font-bold leading-[150%] font-sat text-base text-coral-red">
            Return to Login
          </Link>
        </div>
      </div>
    );
  }

  // Display form
  return (
    <>
      <div className="space-y-2 mb-4">
        <div className="space-y-2 xs:space-y-3 sm:space-y-4">
          <h3 className="text-[#002D40] font-cab text-[28px] md:text-[40px] leading-[120%] font-bold">Forgot Password</h3>
          <p className="text-lg text-dark-teal text-center md:text-center font-sat leading-[150%] font-normal">
            Enter your email address and we&apos;ll send you a link to reset your password.
          </p>
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-6">
          <div className="text-start space-y-2">
            <Input
              variant="outline"
              fieldType="email"
              type="email"
              placeholder="Enter email address"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Invalid email address",
                },
              })}
              className={cn(
                "w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid",
                errors.email ? "border-red-500" : "border-gray-300"
              )}
            />
            {errors.email && <p className="text-coral-red text-sm font-sat">{`${errors.email.message}`}</p>}
          </div>
          <div className="space-y-2">
            <Button disabled={isSubmitting} variant="danger" className="w-full shadow-md font-sat font-medium" aria-label="Send password reset link">
              {isSubmitting ? "SENDING..." : "SEND RESET LINK"}
            </Button>
          </div>
        </div>
      </form>
      <p className="pt-1 sm:pt-2 text-coral-red leading-[150%] font-sat font-normal text-base">
        Remember your password?
        <Link href="/login" className="font-bold underline">
          Login
        </Link>
      </p>
    </>
  );
} 