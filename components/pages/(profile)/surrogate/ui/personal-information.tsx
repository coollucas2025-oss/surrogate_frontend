import { SurrogatePersonalInfoProp } from "@/types/profile";

export default function PersonalInformation({ data }: { data: SurrogatePersonalInfoProp }) {
  const fieldList = [
    { label: "Age", value: data.age ? `${data.age} years` : undefined },
    { label: "Height", value: data.height },
    { label: "Relationship Status", value: data.relationship },
    { label: "Weight", value: data.weight },
    { label: "Children", value: typeof data.hasChildren === 'boolean' ? (data.hasChildren ? "Yes" : "No") : undefined },
    { label: "Willing to Travel", value: typeof data.willingToTravel === 'boolean' ? (data.willingToTravel ? "Yes" : "No") : undefined },
  ];

  const validFields = fieldList.filter(field => field.value !== undefined);

  return (
    <div className="space-y-4">
      <h6 className="font-cab text-2xl font-bold leading-[140%] text-[#002D40]">Personal Information</h6>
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
          <p className="text-center font-sat font-bold leading-[150%] text-[#002D40]">No personal information available</p>
        )}
      </div>
    </div>
  );
}
