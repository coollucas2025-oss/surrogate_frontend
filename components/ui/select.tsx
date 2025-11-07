"use client";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { IoIosArrowDown } from "react-icons/io";

const inputVariants = cva(
  "h-12 w-full px-3 border border-dark-gray font-normal leading-[150%] focus:outline-none text-ui-gray-300 appearance-none ",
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

export default function Select({ children, variant, className, fieldType, ...props }) {
  return (
    <>
      <div className="relative">
        <select {...props} className={cn(inputVariants({ variant, className }))}>
          {children}
        </select>
        <IoIosArrowDown className="absolute top-1/2 -translate-y-1/2 right-3 text-ui-gray-300" />
      </div>
    </>
  );
}
