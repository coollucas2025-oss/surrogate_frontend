import { SurrogateSurrogacyInfoProp } from "@/types/profile";

export default function SurrogacyInformation({ data }: { data: SurrogateSurrogacyInfoProp }) {
  // Create an array of fields to display
  const fieldList = [
    { label: "Type of Surrogacy", value: data.surrogacyType },
    { label: "Working with an Agency", value: typeof data.isAgencyInvolved === 'boolean' ? (data.isAgencyInvolved ? "Yes" : "No") : undefined },
    { label: "First-time Surrogate", value: typeof data.isFirstSurrogacy === 'boolean' ? (data.isFirstSurrogacy ? "Yes" : "No") : undefined },
    { label: "Preferred Intended Parents Location", value: data.intendedParentsLocation },
    { label: "Willing to Help", value: data.helpWillingness },
    { label: "Availability", value: data.whenPlan },
    { label: "Open to carrying twins or multiples", value: typeof data.carryingMultiples === 'boolean' ? (data.carryingMultiples ? "Yes" : "No") : undefined },
    { label: "Good Support System", value: typeof data.hasSupportSystem === 'boolean' ? (data.hasSupportSystem ? "Yes" : "No") : undefined },
    { label: "Relationship with the Intended Parents", value: data.howMuchContact },
    { label: "Do you smoke or use tobacco?", value: typeof data.smoke === 'boolean' ? (data.smoke ? "Yes" : "No") : undefined }
  ];

  // Filter out undefined values
  const validFields = fieldList.filter(field => field.value !== undefined);

  return (
    <>
      <div className="space-y-4">
        <h6 className="font-cab text-2xl font-bold leading-[140%] text-[#002D40]">Surrogacy Information</h6>
        <div className="ui-shadow px-4 py-4 md:px-6 md:py-6 rounded-lg space-y-6 md:space-y-[60px]  border-ui-gray-300  border ">
          {validFields.length > 0 ? (
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-10">
              {validFields.map((field, index) => (
                <li key={index} className="space-y-1">
                  <h6 className=" text-base md:text-xl  text-[#002D40] font-bold leading-[150%] font-sat">{field.label}</h6>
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
