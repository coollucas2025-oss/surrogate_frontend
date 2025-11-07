import { BiShieldQuarter } from "react-icons/bi";

interface ChatSafetyAlertProps {
  className?: string;
}

export default function ChatSafetyAlert({ className = "" }: ChatSafetyAlertProps) {
  return (
    <div className={`p-2 bg-gray-100 rounded-md flex items-center gap-2 ${className}`}>
      <BiShieldQuarter className="text-dark-teal flex-shrink-0" size={20} />
      <p className="text-xs text-dark-teal font-sat font-medium leading-[150%]">
        Always communicate through our platform and be cautious when sharing personal or financial information.
        Never send money. If something feels off, report it to us immediately. We&apos;re here to help!
      </p>
    </div>
  );
} 