"use client";

import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const radioVariants = cva(
  "h-[40px] border inline-block px-4 grid place-items-center cursor-pointer transition-all duration-300",
  {
    variants: {
      variant: {
        primary: "rounded-md",
      },
      active: {
        true: "border-coral-red",
      },
    },
    defaultVariants: {
      variant: "primary",
      active: false,
    },
  }
);

export default function Radio({ variant, className, text, ...props }) {
  return (
    <label
      className={cn(
        radioVariants({
          variant,
          className,
          active: props.checked,
        })
      )}
    >
      <input className="hidden" type="radio" {...props} />
      <div className="flex items-center gap-[12px]">
        <div
          className={cn(
            "h-3 w-3 rounded-full border border-dark-gray transition-all",
            props.checked && "bg-coral-red border-coral-red"
          )}
        ></div>
        <p
          className={cn("text-sm font-medium", props.checked ? "text-coral-red" : "text-[#B0B0B0]")}
        >
          {text}
        </p>
      </div>
    </label>
  );
}
