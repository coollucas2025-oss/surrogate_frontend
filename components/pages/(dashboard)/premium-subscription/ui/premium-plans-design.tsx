import Image from 'next/image';
import React from 'react'

const PremiumPlansDesign = () => {
    const premiumFeatures = [
        "Include your contact info for direct connections",
        "Full access to our surrogate and intended parents database",
        "Customized search filters to find perfect matches",
        "Unlimited messaging with no restrictions",
        "Enhanced visibility",
        "More visibility for your clients and their stories",
      ];
  return (
    <div>

<div className="bg-gray-100 rounded-lg p-4 sm:p-6">
        <h2 className="text-2xl sm:text-3xl font-semibold text-gray-800 mb-4">You are a Premium Member</h2>

        <p className="text-gray-600 text-base mb-4 sm:mb-6">What you are getting:</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {premiumFeatures.map((feature, index) => (
            <div
              key={index}
              className="flex items-start space-x-2 bg-white rounded-lg p-3 shadow-sm"
            >
              <Image
                src="/images/icons/BlueCheck.svg"
                alt="Check"
                width={20}
                height={20}
                className="mt-0.5 flex-shrink-0"
              />
              <span className="text-[#002D40] text-xs pt-1">{feature}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
};

export default PremiumPlansDesign;