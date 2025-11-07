import Link from "next/link";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const linkVariants = cva(
  "transition-all flex items-center  justify-center duration-500 font-sat font-bold h-[48px] inline-block text-center",
  {
    variants: {
      variant: {
        primary: "bg-bright-cyan font-sat drop-shadow-lg text-white px-6 py-0 rounded-[6px] hover:bg-bright-cyan/50 flex items-center justify-center",
        danger: "bg-coral-red drop-shadow-lg font-sat text-white px-6 rounded-[6px] hover:bg-coral-red/50 flex items-center justify-center",
        "danger-outline":
          "border-[2px] border-solid border-coral-red flex items-center justify-center font-sat text-coral-red px-6 rounded-[6px] hover:bg-coral-red hover:text-white",
      },
    },
    defaultVariants: {
      variant: "primary",
    },
  }
);

type PageLinkProps = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "danger" | "danger-outline";
  className?: string;
};

export default function PageLink({ children, variant, className, ...props }: PageLinkProps) {
  return (
    <>
      <Link {...props} className={cn(linkVariants({ variant, className }))}>
        {children}
      </Link>
    </>
  );
}
