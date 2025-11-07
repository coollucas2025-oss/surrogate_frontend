"use client";

import CompletedBar from "@/components/pages/(auth)/register/completed-bar";

export default function InitRegisterForm({ children }) {
  return (
    <>
      <div className="py-10 flex justify-center items-center min-h-screen">
        <div className="container px-0 md:px-4">
          <div className="md:max-w-[600px] mx-auto">
            <div
              className="border-solid border px-0 md:px-10 lg:px-[60px] shadow-sm  
               py-10 rounded-xl">
              <CompletedBar />
              {children}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
