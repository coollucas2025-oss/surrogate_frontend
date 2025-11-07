"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/app/authProvider";
import Loading from "@/app/(auth)/register/loading";
import Step1 from "@/components/pages/(auth)/register/step1";
import Step1Agency from "@/components/pages/(auth)/register/step1-agency";
import Step2 from "@/components/pages/(auth)/register/step2";
import Step2Surrogate from "@/components/pages/(auth)/register/step2-surrogate";
import Step2Agency from "@/components/pages/(auth)/register/step2-agency";
import Step3 from "@/components/pages/(auth)/register/step3";
import Step3Surrogate from "@/components/pages/(auth)/register/step3-surrogate";
import Step4 from "@/components/pages/(auth)/register/step4";

export default function RegistrationForm() {
  useEffect(() => {
    document.title = "Register Steps - FindSurrogate";
  }, []);

  const { user, loading } = useAuth();

  const [step, setStep] = useState(1);

  // Custom setStep function that handles scrolling
  const handleSetStep = (newStep) => {
    // First update the step
    setStep(newStep);

    // Then scroll to top after a short delay to ensure DOM has updated
    setTimeout(() => {
      // Use window.scrollTo instead of container.scrollTo
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }, 10); // Small delay to ensure DOM update
  };

  if (loading || !user) {
    return <Loading />;
  }

  switch (user.role) {
    case "PARENT":
      switch (step) {
        case 1:
          return <Step1 setStep={handleSetStep} />;
        case 2:
          return <Step2 setStep={handleSetStep} />;
        case 3:
          return <Step3 setStep={handleSetStep} />;
        case 4:
          return <Step4 role={user.role} />;
        default:
          return null;
      }
    case "SURROGATE":
      switch (step) {
        case 1:
          return <Step1 setStep={handleSetStep} />;
        case 2:
          return <Step2Surrogate setStep={handleSetStep} />;
        case 3:
          return <Step3Surrogate setStep={handleSetStep} />;
        case 4:
          return <Step4 role={user.role} />;
        default:
          return null;
      }
    case "AGENCY":
      switch (step) {
        case 1:
          return <Step1Agency setStep={handleSetStep} />;
        case 2:
          return <Step2Agency setStep={handleSetStep} />;
        case 3:
          return <Step4 role={user.role} />;
        default:
          return null;
      }
    default:
      return <></>;
  }
}
