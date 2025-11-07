import { cn } from "@/lib/utils";
import { ContactInformationProps } from "@/types/profile";
import { FaEnvelope, FaPhoneAlt, FaGlobe, FaFacebookF, FaInstagram } from "react-icons/fa";
import { useState } from "react";

export default function ContactInformation({ data = {}, title = "Contact Information" }: ContactInformationProps) {
  const [showPopup, setShowPopup] = useState(false);
  const [popupContent, setPopupContent] = useState({ type: "", value: "" });

  const handleClick = (type: string, value?: string) => {
    if (!value) return;

    if (type === "email" || type === "phone") {
      setPopupContent({ type, value });
      setShowPopup(true);
    } else {
      switch (type) {
        case "email":
          window.location.href = `mailto:${value}`;
          break;
        case "phone":
          window.location.href = `tel:${value}`;
          break;
        default:
          window.open(value, "_blank");
          break;
      }
    }
  };

  const handleDirectAction = () => {
    const { type, value } = popupContent;
    if (type === "email") {
      window.location.href = `mailto:${value}`;
    } else if (type === "phone") {
      window.location.href = `tel:${value}`;
    }
    setShowPopup(false);
  };

  return (
    <div className="space-y-3 relative">
      <h3 className="text-2xl font-bold font-cab leading-[130%]">{title}</h3>
      <div className="ui-shadow md:px-6 md:py-4 p-5 rounded-lg  border-ui-gray-300 border">
        <div className="flex items-center justify-center gap-5 py-1">
          <button
            aria-label="Email"
            type="button"
            disabled={!data.email}
            onClick={() => handleClick("email", data.email)}
            className={cn(
              "h-10 w-12 rounded-lg grid place-items-center transition-all duration-500 shadow-md",
              data.email
                ? "bg-white text-coral-red hover:bg-coral-red hover:text-white"
                : "bg-ui-gray-200 text-ui-gray-400 cursor-not-allowed"
            )}
          >
            <FaEnvelope size={20} />
          </button>

          <button
            aria-label="Phone"
            type="button"
            disabled={!data.phone}
            onClick={() => handleClick("phone", data.phone)}
            className={cn(
              "h-10 w-12 rounded-lg grid place-items-center transition-all duration-500 shadow-md ",
              data.phone
                ? "bg-white text-coral-red hover:bg-coral-red hover:text-white"
                : "bg-ui-gray-200 text-ui-gray-400 cursor-not-allowed"
            )}
          >
            <FaPhoneAlt size={20} />
          </button>

          <button
            aria-label="Website"
            type="button"
            disabled={!data.website}
            onClick={() => handleClick("website", data.website)}
            className={cn(
              "h-10 w-12 rounded-lg grid place-items-center transition-all duration-500 shadow-md ",
              data.website
                ? "bg-white text-coral-red hover:bg-coral-red hover:text-white"
                : "bg-ui-gray-200 text-ui-gray-400 cursor-not-allowed"
            )}
          >
            <FaGlobe size={20} />
          </button>

          <button
            aria-label="Facebook"
            type="button"
            disabled={!data.facebook}
            onClick={() => handleClick("facebook", data.facebook)}
            className={cn(
              "h-10 w-12 rounded-lg grid place-items-center transition-all duration-500 shadow-md ",
              data.facebook
                ? "bg-white text-coral-red hover:bg-coral-red hover:text-white"
                : "bg-ui-gray-200 text-ui-gray-400 cursor-not-allowed"
            )}
          >
            <FaFacebookF size={20} />
          </button>

          <button
            aria-label="Instagram"
            type="button"
            disabled={!data.instagram}
            onClick={() => handleClick("instagram", data.instagram)}
            className={cn(
              "h-10 w-12 rounded-lg grid place-items-center transition-all duration-500 shadow-md ",
              data.instagram
                ? "bg-white text-coral-red hover:bg-coral-red hover:text-white"
                : "bg-ui-gray-200 text-ui-gray-400 cursor-not-allowed"
            )}
          >
            <FaInstagram size={20} />
          </button>
        </div>
      </div>

      {showPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 p-4 !-mt-4">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md mx-auto">
            <div className="p-5">
              <h3 className="text-lg font-semibold mb-3 text-coral-red">
                {popupContent.type === "email" ? "Email Address" : "Phone Number"}
              </h3>
              <p className="text-gray-700 mb-5 break-all text-sm sm:text-base">{popupContent.value}</p>
            </div>
            <div className="flex border-t border-gray-200">
              <button
                aria-label="Close"
                onClick={() => setShowPopup(false)}
                className="flex-1 py-3 px-2 text-center text-gray-700 hover:bg-gray-100 text-sm sm:text-base rounded-bl-lg"
              >
                Close
              </button>
              <button
                onClick={handleDirectAction}
                className="flex-1 py-3 px-2 text-center bg-coral-red text-white hover:bg-coral-red/90 text-sm sm:text-base rounded-br-lg"
              >
                {popupContent.type === "email" ? "Send Email" : "Call Now"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 