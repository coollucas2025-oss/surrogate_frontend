import React from "react";
import Image from "next/image";

const YourPlan: React.FC = () => {
  const premiumFeatures = [
    "Be the first to connect with new surrogates",
    "Get notified as soon as surrogates sign up",
    "Get featured on the homepage",
    "Priority positioning in the directory",
    "Include your contact info for direct connections",
    "Unlimited messaging with no restrictions",
    "Full access to our surrogate and intended parents database",
    "More visibility for your clients and their stories",
    "Customized search filters to find perfect matches",
    "Be part of limited Elite users",
  ];

  return (
    <div className="max-w-5xl mx-auto p-1 sm:p-2 md:p-6 space-y-8 bg-gray-100 md:bg-white">
      {/* Premium Member Section */}
      <div className="bg-gray-100 rounded-lg p-1 sm:p-2 md:p-4">
        <h2 className="text-3xl font-semibold font-sat text-dark-teal mb-4">You are a Elite Member</h2>

        <p className="text-gray-600 text-base mb-4 font-sat font-normal">What you are getting:</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {premiumFeatures.map((feature, index) => (
            <div
              key={index}
              className="flex items-start space-x-2 bg-white rounded-lg p-2
             shadow-sm"
            >
              <Image
                src="/images/icons/BlueCheck.svg"
                alt="Check"
                width={20}
                height={20}
                className="mt-0.5 flex-shrink-0"
              />
              <span className="text-[#002D40] text-xs pt-1 font-sat">{feature}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default YourPlan;
