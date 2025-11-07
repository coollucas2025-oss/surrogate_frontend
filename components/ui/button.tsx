import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva("font-bold leading-[150%] transition-all duration-300 h-12", {
  variants: {
    variant: {
      "primary": "bg-bright-cyan text-white py-3 px-6 rounded-[6px] hover:bg-bright-cyan/50",
      "danger": "bg-coral-red text-white py-3 px-6 rounded-[6px] hover:bg-coral-red/50",
      "danger-outline":
        "border border-coral-red text-coral-red px-6 rounded-[6px] hover:bg-coral-red hover:text-white",
      "gray-outline":
        "border border-dark-teal text-dark-teal px-6 rounded-[6px] hover:bg-dark-teal hover:text-white",
      "primary-outline":
        "border border-bright-turquoise text-bright-turquoise px-6 rounded-[6px] hover:bg-bright-turquoise hover:text-white",
      info: "bg-ui-gray-200 text-coral-red py-3 px-6 rounded-[6px] hover:bg-coral-red hover:text-white",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

export default function Button({ children, variant, className, ...props }) {
  return (
    <>
      <button {...props} className={cn(buttonVariants({ variant, className }))}>
        {children}
      </button>
    </>
  );
}
