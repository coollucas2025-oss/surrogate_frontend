"use client";
import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/app/authProvider";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import Select from "react-select";
import { cn, reactSelectStyle } from "@/lib/utils";
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";
import { apiClient } from "@/utils/api";
import AuthLayout from "@/components/layouts/auth-layout";

export default function Register() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    document.title = "Register - FindSurrogate";

    if (loading) return;

    if (user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    watch,
  } = useForm();

  const handleEmailSubmit = (data) => {
    setEmail(data.email);
    setStep(2);
  };

  const handleFinalSubmit = async (data) => {
    try {
      setIsSubmitting(true);

      const result = await apiClient.post("/auth/register", {
        email,
        password: data.password,
        role: data.role.value,
      });

      toast.success(
        result.data?.message || "Registration successful.\nPlease verify your email to continue."
      );
      setTimeout(() => {
        router.push("/login");
      }, 1000);
    } catch (error) {
      toast.error(error.message || "Registration failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      {step === 1 && (
        <div className="space-y-4 xs:space-y-6 sm:space-y-8 lg:space-y-10  w-full">
          <div className="space-y-2 xs:space-y-3 sm:space-y-4">
            <h4 className="text-[#002D40] font-cab text-[28px] md:text-[40px] leading-[120%] font-bold">
              Join FindSurrogate
            </h4>
            <p className="text-lg text-dark-teal text-center md:text-center font-sat leading-[150%] font-normal">
              Sign up for free, no commitments
            </p>
          </div>
          <div className="space-y-2 xs:space-y-3">
            <a
              href={`${process.env.NEXT_PUBLIC_API_URL}/auth/google`}
              className="text-sm font-medium text-dark-teal flex items-center gap-[10px] py-3 border border-dark-gray w-full justify-center rounded-md font-sat hover:bg-dark-gray transition-colors duration-500"
            >
              <Image height={24} width={24} src="/images/icons/google-icon.svg" alt="icon" />
              Continue with Google
            </a>
          </div>
          <div className="flex items-center gap-4 xs:gap-9  font-sat">
            <div className="h-[1px] w-full bg-dark-gray" />
            <p className="text-dark-gray  font-sat">or</p>
            <div className="h-[1px] w-full bg-dark-gray" />
          </div>
          <form onSubmit={handleSubmit(handleEmailSubmit)}>
            <div className="space-y-10">
              <div className="text-start">
                <Input
                  variant="primary"
                  fieldType="email"
                  placeholder="Enter email address"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Invalid email format",
                    },
                    setValueAs: (value) => value?.toLowerCase(),
                  })}
                  className={cn(
                    "w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid",
                    errors.email ? "border-coral-red" : "border-gray-300"
                  )}
                />
                {errors.email && <p className="text-coral-red text-sm font-sat">Email is required</p>}
              </div>
              <div className="space-y-2">
                <Button disabled={!!errors.email} variant="danger" className="w-full shadow-md font-sat font-medium">
                  CONTINUE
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
          <p className="text-coral-red leading-[150%] font-sat font-normal text-base">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold underline">
              Log in
            </Link>
          </p>
        </div>
      )}

      {step === 2 && (
        <>
          <div className="space-y-4">
            <h4 className="mb-2 xs:mb-3 sm:mb-4 text-[#002D40] font-cab text-[28px] md:text-[40px] leading-[120%] font-bold">
              Welcome to FindSurrogate
            </h4>
          </div>
          <form onSubmit={handleSubmit(handleFinalSubmit)}>
            <div className="space-y-5">
              <div className="text-start space-y-2">
                <p className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Create your password</p>
                <Input
                  variant="primary"
                  fieldType="password"
                  placeholder="Enter a new Password"
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters long",
                    },
                    maxLength: {
                      value: 20,
                      message: "Password cannot be more than 20 characters",
                    },
                  })}
                  className={cn(
                    "w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid",
                    errors.password ? "border-coral-red" : "border-gray-300"
                  )}
                />
                {errors.password && (
                  <p className="whitespace-pre-wrap text-coral-red text-sm font-sat">
                    {`${errors.password.message}`}
                  </p>
                )}
              </div>
              <div className="text-start space-y-2">
                <p className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Confirm your password</p>
                <Input
                  variant="primary"
                  fieldType="password"
                  placeholder="Enter a Confirm Password"
                  {...register("confirmPassword", {
                    required: "Confirm Password is required",
                    validate: (value) => value === watch("password") || "Passwords don't match",
                  })}
                  className={cn(
                    "w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat h-[48px] border-[#EAEAEA] border-solid",
                    errors.confirmPassword ? "border-coral-red" : "border-gray-300"
                  )}
                />
                {errors.confirmPassword && (
                  <p className="text-coral-red text-sm font-sat whitespace-pre-wrap">
                    {`${errors.confirmPassword.message}`}
                  </p>
                )}
              </div>
              <div className="text-start space-y-2">
                <p className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">I want to sign up as</p>
                <Controller
                  control={control}
                  name="role"
                  rules={{
                    required: "Role is required",
                  }}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={[
                        { label: "Surrogate", value: "SURROGATE" },
                        { label: "Intended Parent", value: "PARENT" },
                        { label: "Agency", value: "AGENCY" },
                      ]}
                      styles={{
                        ...reactSelectStyle,
                        placeholder: (base) => ({
                          ...base,
                          color: "#9CA3AF",
                          fontWeight: "500",
                          // dark teal
                        }),
                        option: (base, state) => ({
                          ...base,
                          color: state.isSelected ? "#002D40" : "#002D40", // white text for selected, dark teal otherwise
                          backgroundColor: state.isSelected
                            ? "" // highlight selected option
                            : state.isFocused
                              ? "" // highlight on hover/focus
                              : "white",
                          fontWeight: "500",
                          fontFamily: "Satoshi",
                          cursor: "pointer",
                        }),
                      }}
                      className="font-sat"
                      placeholder="Select your role"
                      menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                      menuPosition="fixed"
                    />
                  )}
                />
                {errors.role && (
                  <p className="text-coral-red font-sat text-sm whitespace-pre-wrap">
                    {`${errors.role.message}`}
                  </p>
                )}
              </div>

              <div className="space-y-4">
                <Button
                  variant="danger"
                  type="submit"
                  className="w-full shadow-md font-sat font-medium"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Registering..." : "CREATE ACCOUNT"}
                </Button>
              </div>
            </div>
          </form>

          <p className="pt-1 sm:pt-2 leading-[150%] font-sat font-normal text-base text-coral-red mt-1 xs:mt-2 sm:mt-3 ">
            Already have an account?{" "}
            <Link href="/login" className="font-bold underline">
              Log in
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}
