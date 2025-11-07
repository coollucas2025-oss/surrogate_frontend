"use client";

import { toast } from "sonner";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/api";
import { FaSpinner } from "react-icons/fa";

const LoginSuccess = () => {
  const router = useRouter();
  const { data: user, isLoading, isError, error, refetch } = useUser({
    // Set lower staleTime to ensure fresh data on login success
    staleTime: 0
  });
  // Add a ref to track if we've already shown the success toast
  const successToastShownRef = useRef(false);

  useEffect(() => {
    const handleLoginSuccess = async () => {
      try {
        // Force a refetch of user data to ensure we have the latest data after login
        await refetch();

        // If we have user data, login was successful
        if (user) {
          // Only show the success toast if we haven't shown it already
          if (!successToastShownRef.current) {
            toast.success("Successfully logged in!");
            successToastShownRef.current = true;
          }

          // Small delay for better user experience
          setTimeout(() => {
            // Redirect based on user state
            if (!user.role) {
              router.replace("/register/steps/role");
            } else if (!user.completeness || user.completeness < 80) {
              router.replace("/register/steps");
            } else {
              router.replace("/dashboard");
            }
          }, 500);
        }
      } catch (err) {
        console.error("Login success error:", err);
        toast.error("Authentication failed. Please try again.");

        // Redirect to login page after a short delay
        setTimeout(() => {
          router.replace("/login");
        }, 1500);
      }
    };

    // Only attempt to handle login success if not currently loading
    if (!isLoading) {
      handleLoginSuccess();
    }
  }, [user, isLoading, router, refetch]);

  // Handle error state
  useEffect(() => {
    if (isError) {
      console.error("Authentication error:", error);
      toast.error("Authentication failed. Please try again.");

      // Redirect to login page after a short delay
      setTimeout(() => {
        router.replace("/login");
      }, 500);
    }
  }, [isError, error, router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      {isLoading ? (
        <>
          <div className="flex flex-col items-center justify-center">
            <div className='flex justify-center my-4'>
              <FaSpinner className='animate-spin text-primary' size={34} />
            </div>

            <p className="mt-4 text-2xl font-sat font-bold text-dark-teal animate-pulse">
              Logging you in, please wait...
            </p>
          </div>
        </>
      ) : isError ? (
        <>
          <div className="flex flex-col items-center justify-center">
            {/* Simple Circular Spinner */}
            <div className="w-12 h-12 border-[3px] border-dark-teal border-t-transparent rounded-full animate-spin"></div>
            <p className="text-coral-red text-2xl font-sat font-bold">Authentication failed. Please try again.</p>
            <p className="mt-3 text-2xl font-sat font-bold text-dark-teal animate-pulse">Redirecting to login page...</p>
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-col items-center justify-center">
            <div className='flex justify-center my-4'>
              <FaSpinner className='animate-spin text-primary' size={34} />
            </div>
            {/* Loader Text */}
            <p className="mt-4 text-2xl font-sat font-bold text-dark-teal animate-pulse">
              Login successful! Redirecting...
            </p>
          </div>
        </>

      )}
    </div>
  );
};

export default LoginSuccess;
