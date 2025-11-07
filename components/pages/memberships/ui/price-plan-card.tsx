"use client";
import Button from "@/components/ui/button";
import { api } from "@/utils/api";
import { useState } from "react";
import { toast } from "sonner";

export interface PricePlanCardProps {
  data: any;
  previewMode?: boolean;
}

export const PricePlanCard: React.FC<PricePlanCardProps> = ({ data, previewMode = false }) => {
  const [isLoading, setIsLoading] = useState(false);

  // Create a checkout session
  const getStartHandler = async () => {
    if (previewMode) {
      return; // Do nothing in preview mode
    }

    try {
      setIsLoading(true);
      const result = await api.subscription.create({
        planId: data.id,
      });

      if (!result) {
        toast.error("Failed to create checkout session");
      }

      window.open(result.data.url, "_self");
    } catch (error) {
      console.log(error);
      toast.error(error.response.data.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Get the abbreviation of the term
  function getAbbreviation(term) {
    const map = {
      monthly: "Mon",
      quarterly: "Qtr",
      yearly: "Yr",
    };
    return map[term.toLowerCase()] || "Invalid term";
  }

  // Get the display unit - use custom unit if available, otherwise generate abbreviation
  function getDisplayUnit() {
    if (data?.unit) {
      return data.unit;
    }
    // Fallback to existing abbreviation logic
    return `${getAbbreviation(data.name.split(" ")[0])}`;
  }

  if (!data) return null;

  return (
    <>
      <div className="py-6 px-6 ui-shadow rounded-xl drop-shadow-md border border-solid">
        <div className="pb-6 border-b border-b-dark-teal">
          <h6 className="text-3xl font-cab text-dark-teal font-bold leading-[130%] ">{data?.name}</h6>
          <p className="font-sat font-normal leading-[150%] text-dark-teal text-base">{data?.level}</p>
        </div>
        <div className="py-5 space-y-1">
          <h3 className="text-coral-red font-sat font-bold">
            ${data?.price}
            <span className="text-xl font-normal">/{getDisplayUnit()}</span>
          </h3>
          <p className="md:text-lg text-base font-sat leading-[150%]">{data?.description}</p>
        </div>
        <Button
          disabled={isLoading || previewMode}
          onClick={getStartHandler}
          className="w-full font-sat font-medium"
          variant={previewMode ? "outline" : "danger"}
        >
          {previewMode ? "PREVIEW MODE" : isLoading ? "PROCESSING..." : "GET STARTED"}
        </Button>
      </div>
    </>
  );
};

// Default export for backward compatibility
export default PricePlanCard;
