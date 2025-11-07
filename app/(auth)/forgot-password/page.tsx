import { Metadata } from "next";
import ForgotPasswordForm from "@/components/pages/(auth)/forgot-password/forgot-password-form";
import AuthLayout from "@/components/layouts/auth-layout";

export const metadata: Metadata = {
  title: "Forgot Password | FindSurrogate",
  description:
    "Reset your password on FindSurrogate - the platform connecting surrogates, intended parents, and agencies.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthLayout>
      <ForgotPasswordForm />
    </AuthLayout>
  );
} 