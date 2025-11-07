import * as Flag from "country-flag-icons/react/3x2";
import { hasFlag } from "country-flag-icons";

export default function CountryFlag({ countryCode, className = "w-6 h-6" }) {
  if (!countryCode || !hasFlag(countryCode)) return null;
  const FlagComponent = Flag[countryCode];
  return (
    <>
      <FlagComponent className={className} />
    </>
  );
}
