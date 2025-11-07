import { Metadata } from "next";
import ResetPasswordForm from "@/components/pages/(auth)/reset-password/reset-password-form";
import AuthLayout from "@/components/layouts/auth-layout";

export const metadata: Metadata = {
  title: "Reset Password | FindSurrogate",
  description:
    "Reset your password on FindSurrogate - the platform connecting surrogates, intended parents, and agencies.",
};

export default function ResetPasswordPage() {
  return (
    <AuthLayout>
      <ResetPasswordForm />
    </AuthLayout>
  );
} 