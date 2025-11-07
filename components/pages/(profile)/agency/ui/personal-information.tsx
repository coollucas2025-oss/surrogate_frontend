"use client";

import { serviceMap, membershipMap } from "@/data/data";
import { AgencyPersonalInfoProp } from "@/types/profile";

export default function AgencyPersonalInformation({ data }: { data: AgencyPersonalInfoProp }) {
  const fieldList = [
    { label: "Agency Name", value: data.agencyName },
    { label: "We assist the following groups", value: data.group },
    { label: "Years in Operation", value: data.operatingTime },
    { label: "Services for International Clients", value: typeof data.workInternational === 'boolean' ? (data.workInternational ? "Yes" : "No") : undefined },
    { label: "Average Journey Length", value: data.journey },
    { label: "Services", value: data.services?.length > 0 ? data.services.map(service => serviceMap[service]).join(", ") : undefined },
    { label: "Average Matching Time", value: data.matching },
    { label: "Membership and Affiliations", value: data.membership?.length > 0 ? data.membership.map(membership => membershipMap[membership]).join(", ") : undefined },
  ];

  const validFields = fieldList.filter(field => field.value !== undefined);

  return (
    <div className="space-y-4">
      <h3 className="font-cab text-2xl font-bold leading-[140%] text-[#002D40]">Personal Information</h3>
      <div className="ui-shadow px-4 md:px-6 py-4 md:py-6 rounded-lg space-y-6 md:space-y-[60px] border-ui-gray-300 border">
        {validFields.length > 0 ? (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-10">
            {validFields.map((field, index) => (
              <li key={index} className="space-y-1">
                <h6 className="text-base md:text-xl  text-[#002D40] font-bold leading-[150%] font-sat">{field.label}</h6>
                <p className="text-base md:text-xl text-[#002D40] font-normal leading-[150%] font-sat">{field.value}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-center font-sat font-bold leading-[150%] text-[#002D40]">No agency information available</p>
        )}
      </div>
    </div>
  );
}
