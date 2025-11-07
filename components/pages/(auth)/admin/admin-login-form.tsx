"use client";

import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAuth } from "@/app/authProvider";

export default function AdminLoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { loginAdmin } = useAuth();

  // Handle form submission
  const onSubmit = async (credentials) => {
    try {
      setIsSubmitting(true);
      await loginAdmin(credentials);
      toast.success("Admin login successful");
      router.push("/admin/dashboard");
    } catch (error) {
      console.error("Admin login error:", error);
      toast.error(
        error.response?.data?.message || "Admin login failed. Please check your credentials."
      );
      reset();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="-space-y-[2px]">
        <h5 className="text-dark-teal mb-4">Admin Login</h5>
        {/* <p className="text-gray-600 mt-1 mb-4">This area is restricted to administrators</p> */}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-6">
          <div className="text-start space-y-2">
            <Input
              variant="outline"
              fieldType="email"
              type="email"
              placeholder="Admin Email"
              {...register("email", {
                required: "Email is required",
              })}
              className={cn(errors.email && "border-red-500")}
            />
            {errors.email && <p className="text-red-500 text-sm">{`${errors.email.message}`}</p>}
          </div>
          <div className="text-start space-y-2">
            <Input
              variant="outline"
              fieldType="password"
              placeholder="Admin Password"
              {...register("password", {
                required: "Password is required",
              })}
              className={cn(errors.password && "border-red-500")}
            />
            {errors.password && (
              <p className="text-red-500 text-sm">{`${errors.password.message}`}</p>
            )}
          </div>
          <div className="space-y-4">
            <Button disabled={isSubmitting} variant="danger" className="w-full shadow-md">
              {isSubmitting ? "VERIFYING..." : "ADMIN LOGIN"}
            </Button>
          </div>
        </div>
      </form>
      {/* <p className="text-gray-600 mt-4">
        <Link href="/login" className="text-coral-red font-semibold">
          Return to standard login
        </Link>
      </p> */}
    </>
  );
}
