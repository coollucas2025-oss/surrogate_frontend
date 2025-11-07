"use client";

import AdminLoginForm from "@/components/pages/(auth)/admin/admin-login-form";
import { useEffect } from "react";
import { useAuth } from "@/app/authProvider";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

// export const dynamic = 'force-dynamic';

export default function AdminLogin() {
  const { isAdminAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // document.title = "Admin Login - FindSurrogate";

    if (loading) return;

    // If already logged in as admin
    if (isAdminAuthenticated) {
      router.push("/admin/dashboard");
    }
   
  }, [isAdminAuthenticated, loading, router]);

  return (
    // <AuthLayout>
    <section className="h-screen place-items-center bg-gray-50">
      <div className="xl:px-28 lg:px-16 md:px-10 px-4 h-screen overflow-y-auto scrollbar-transparent flex items-center justify-center w-full">
        <div className="text-center space-y-4 xl:space-y-6 py-16 w-full">
          <div className="flex justify-center lg:pb-16 md:pb-14 pb-10">
            <Link href="/">
              <Image height={51} width={183} 
              src="/images/findsurrogate-logo.webp" alt="icon" />
            </Link>
          </div>
          <div className="mx-auto w-full max-w-md p-8 bg-white border rounded-2xl shadow-lg">
            <AdminLoginForm />
          </div>
        </div>
      </div>
    </section>
  );
}
