"use client";

import LoginForm from "@/components/pages/(auth)/login/login-form";
import AuthLayout from "@/components/layouts/auth-layout";
import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";

export default function Login() {
  const searchParams = useSearchParams();
  const errorShownRef = useRef(false);
  const needsReactivationShownRef = useRef(false);
  useEffect(() => {
    document.title = "Login - FindSurrogate";

    const error = searchParams.get("error");
    if (error && !errorShownRef.current) {
      toast.error(decodeURIComponent(error));
      errorShownRef.current = true;
    }

    const needsReactivation = searchParams.get("needsReactivation");
    if (needsReactivation === "true" && !needsReactivationShownRef.current) {
      toast.info("This account was previously deleted. A reactivation link has been sent to your email.");
      needsReactivationShownRef.current = true;
    }
  }, [searchParams]);

  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  );
}
