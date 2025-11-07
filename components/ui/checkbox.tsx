"use client";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { GiCheckMark } from "react-icons/gi";

const checkboxVariants = cva(" rounded grid place-items-center cursor-pointer", {
  variants: {
    variant: {
      primary: "h-[18px] w-[18px] border border-dark-teal",
      secondary: "h-8 w-8 border border-gray-300",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

const iconSize = {
  primary: 10,
  secondary: 20,
};

export default function Checkbox({ variant, className, checked, onChange, ...props }) {
  const handleClick = () => {
    if (onChange) {
      onChange({ target: { checked: !checked } }); // Simulate checkbox change
    }
  };

  return (
    <div
      className={cn(checkboxVariants({ variant }), className, {
        "bg-coral-red border-coral-red": checked,
      })}
      onClick={handleClick} // Handle click on the container
      role="checkbox"
      aria-checked={checked}
      tabIndex={0} // Make it keyboard-focusable
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") handleClick(); // Handle keyboard interaction
      }}
      {...props}
    >
      {/* Hidden checkbox for form compatibility */}
      <input
        type="checkbox"
        className="hidden"
        checked={checked}
        readOnly // Mark as read-only since we're handling changes manually
      />
      {/* Checkmark icon */}
      {checked && <GiCheckMark size={iconSize[variant] || 10} className="text-white" />}
    </div>
  );
}
