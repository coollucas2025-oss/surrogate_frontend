"use client";

import { useEffect, useState } from "react";
import { agencyFeatures, parentFeatures } from "@/data/data";
import Features from "./features";
import PricePlanCard from "./ui/price-plan-card";
// import ElitePlanCard from "./ui/elite-plan-card";
import Features2 from "./features-2";
import { apiClient } from "@/utils/api";
import { useAuth } from "@/app/authProvider";
import { toast } from "sonner";
import { usePathname } from "next/navigation";
import FreeTrialFlow from "./free-trial";
import { freeTrialApi } from "@/api/freeTrial";
import PremiumPlans from "../(dashboard)/premium-subscription/ui/premium-plans";

export default function PricePlan({ title }) {
  const { user } = useAuth();
  const pathname = usePathname();
  const [parentPlans, setParentPlans] = useState([]);
  const [agencyPlans, setAgencyPlans] = useState([]);
  const [elitePlan, setElitePlan] = useState(null);
  const [eliteConfig, setEliteConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isTrialVisible, setIsTrialVisible] = useState(false);
  const [isUserEligible, setIsUserEligible] = useState(false);

  // Initialize the free trial flow
  const freeTrialFlow = FreeTrialFlow();
  const isParentMembershipPage = pathname === "/memberships/parent";

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        // Fetch all plans and elite configuration in parallel
        const [parentData, agencyData, eliteConfigData, freeTrialConfig] = await Promise.all([
          apiClient.get("/plans/parents"),
          apiClient.get("/plans/agencies"),
          apiClient.get("/plans/elite-config"),
          freeTrialApi.getFreeTrialConfig().catch(() => ({ data: { isVisible: true } })),
        ]);

        // Set trial visibility based on server config
        setIsTrialVisible(freeTrialConfig?.data?.isVisible || false);

        // Separate elite plan from regular plans for agency
        if (user?.role === "AGENCY" && agencyData) {
          const plans = [...agencyData?.data];
          const eliteIndex = plans.findIndex(plan => plan.level === "ELITE");

          if (eliteIndex !== -1) {
            setElitePlan(plans.splice(eliteIndex, 1)[0]);
          }

          setAgencyPlans(plans);
        } else {
          setAgencyPlans(agencyData?.data || []);
        }

        setParentPlans(parentData?.data || []);
        setEliteConfig(eliteConfigData?.data || null);
      } catch (error) {
        console.error("Error fetching plans:", error);
        toast.error("Error fetching plans");
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, [user?.role]);

  // Check user eligibility for free trial
  useEffect(() => {
    const checkEligibility = async () => {
      if (user?.role === "PARENT") {
        try {
          const response = await freeTrialApi.checkEligibility();
          setIsUserEligible(response.data?.isEligible || false);
        } catch (error) {
          console.error("Error checking free trial eligibility:", error);
          setIsUserEligible(false);
        }
      }
    };

    if (user?.role === "PARENT" && !loading) {
      checkEligibility();
    }
  }, [user?.role, loading]);

  // Auto-trigger free trial modal after 3 seconds if conditions are met
  useEffect(() => {
    let timer;
    if (
      user?.role === "PARENT" &&
      isParentMembershipPage &&
      isTrialVisible &&
      !loading &&
      isUserEligible
    ) {
      timer = setTimeout(() => {
        freeTrialFlow.openTrialFlow();
      }, 3000);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [user?.role, isParentMembershipPage, isTrialVisible, loading, isUserEligible]);

  return (
    <section className="pt-6 pb-6 md:pt-5 md:pb-10 mt-[60px] md:mt-[120px]">
      <div className="container">
        <div className="flex lg:flex-row flex-col-reverse gap-10">
          <div className="flex-1 space-y-3 md:space-y-10">
            <div className="space-y-3 text-center py-6 md:py-0">
              <p className="text-sm md:text-base font-bold font-sat leading-[150%] text-coral-red uppercase">
                CHOOSE YOUR MEMBERSHIP
              </p>
              <h3 className="text-dark-teal font-cab md:text-5xl leading-[120%] font-semibold">Pricing Plan</h3>
              <p className="md:text-lg text-base font-sat font-normal  text-dark-teal leading-[150%]">{title}</p>
            </div>

            {/* Features Section */}
            <Features2 data={parentFeatures} />

            {/* Regular Pricing Plans */}
            {loading ? (
              <p className="text-center font-sat text-dark-teal ">Loading plans...</p>
            ) : (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                {user?.role === "PARENT" &&
                  parentPlans.map((item, i) => <PricePlanCard key={i} data={item} />)}

                {user?.role === "AGENCY" &&
                  agencyPlans.map((item, i) => <PricePlanCard key={i} data={item} />)}
              </div>
            )}

            <PremiumPlans />


            {/* Elite Plan for Agencies */}
            {/* {user?.role === "AGENCY" && elitePlan && (
              <div className="mb-10">
                <ElitePlanCard data={elitePlan} eliteConfig={eliteConfig} />
              </div>
            )} */}
          </div>

          {/* Feature Section */}
          <Features data={user?.role === "PARENT" ? parentFeatures : agencyFeatures} />
        </div>
      </div>

      {/* Render the free trial modals */}
      {freeTrialFlow.modals}
    </section>
  );
}
