"use client";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { LuEye, LuEyeOff } from "react-icons/lu";
import { useState } from "react";

const inputVariants = cva(
  "h-12 w-full px-3 border border-dark-gray font-normal leading-[150%] focus:outline-none",
  {
    variants: {
      variant: {
        primary: "rounded-md",
      },
    },
    defaultVariants: {
      variant: "primary",
    },
  }
);

export default function Input({ variant, className, fieldType, ...props }) {
  const [isEye, setIsEye] = useState(false);

  return (
    <>
      {fieldType === "password" ? (
        <div className="relative">
          <input
            type={isEye ? "text" : "password"}
            {...props}
            className={cn(inputVariants({ variant, className }))}
          />
          <button
            type="button"
            onClick={() => setIsEye(!isEye)}
            className="absolute top-1/2 -translate-y-1/2 right-2 text-ui-gray-300 p-2 rounded-full"
          >
            {isEye ? <LuEye size={20} /> : <LuEyeOff size={20} />}
          </button>
        </div>
      ) : (
        <input {...props} className={cn(inputVariants({ variant, className }))} />
      )}
    </>
  );
}
