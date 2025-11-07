import { ParentSurrogacyInfoProp } from "@/types/profile";

export default function SurrogacyInformation({ data }: { data: ParentSurrogacyInfoProp }) {
  // Create an array of fields to display
  const fieldList = [
    { label: "Type of Surrogacy", value: data.surrogacyType },
    { label: "Type of Journey", value: data.journeyType },
    { label: "First Surrogacy Journey", value: typeof data.isFirstSurrogacy === 'boolean' ? (data.isFirstSurrogacy ? "Yes" : "No") : undefined },
    { label: "Frozen Embryos", value: typeof data.hasFrozenEmbryos === 'boolean' ? (data.hasFrozenEmbryos ? "Yes" : "No") : undefined },
    { label: "Preferred Surrogate Location", value: data.surrogateLocation },
    { label: "Working with an Agency", value: typeof data.isAgencyInvolved === 'boolean' ? (data.isAgencyInvolved ? "Yes" : "No") : undefined },
    { label: "Availability", value: data.whenPlan },
    { label: "Relationship with the Surrogate", value: data.howMuchContact },
  ];

  // Filter out undefined values
  const validFields = fieldList.filter(field => field.value !== undefined);

  return (
    <>
      <div className="space-y-4">
        <h3 className="font-cab text-2xl font-bold leading-[140%] text-[#002D40]">Surrogacy Information</h3>
        <div className="ui-shadow px-4 py-4 md:px-6 md:py-6 rounded-lg space-y-6 md:space-y-[60px] border-ui-gray-300 border">
          {validFields.length > 0 ? (
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-10">
              {validFields.map((field, index) => (
                <li key={index} className="space-y-1">
                  <h4 className="text-base md:text-xl  text-[#002D40] font-bold leading-[150%] font-sat">{field.label}</h4>
                  <p className="text-base md:text-xl text-[#002D40] font-normal leading-[150%] font-sat">{field.value}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center font-sat font-bold leading-[150%] text-[#002D40]">No surrogacy information available</p>
          )}
        </div>
      </div>
    </>
  );
}
