"use client";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const textareVariants = cva(
  "h-[180px] w-full px-3 border border-dark-gray font-normal leading-[150%] focus:outline-none placeholder:text-ui-gray-300",
  {
    variants: {
      variant: {
        primary: "rounded-md py-3",
      },
    },
    defaultVariants: {
      variant: "primary",
    },
  }
);

export default function Textarea({ variant, className, ...props }) {
  return (
    <>
      <textarea {...props} className={cn(textareVariants({ variant, className }))} />
    </>
  );
}
