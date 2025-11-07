"use client";
import Button from "@/components/ui/button";
import Link from "next/link";
import { useState } from "react";
import { FiPlus } from "react-icons/fi";
import { Collapse } from "react-collapse";
import { intendedParentsFaq, professionalFaq, surrogatesFaq } from "@/data/data";
import { cn } from "@/lib/utils";
import { useAuth } from "@/app/authProvider";

const tabs = ["Intended Parents", "Surrogates", "Professionals"];

const faqData = [intendedParentsFaq, surrogatesFaq, professionalFaq];

// tab button component
const TabButton = ({ isActive, onClick, children }) => (
  <Button
    className="p-2 text-xs whitespace-pre h-auto md:text-base md:h-[40px] md:py-0 md:px-6 font-sat font-medium"
    onClick={onClick}
    variant={isActive ? "danger" : "danger-outline"}
  >
    {children}
  </Button>
);

// faq item component
const FaqItem = ({ question, answer, isActive, onToggle }) => (
  <div className="bg-white shadow-[0px_2px_6px_2px_rgba(0,0,0,0.10)] p-4 rounded-xl
   hover:bg-ui-gray-100 transition-all duration-500">
    <button
      onClick={onToggle}
      className="flex md:items-center justify-between w-full text-dark-teal font-medium font-sat"
    >
      <p className="text-start font-sat font-medium text-base">{question}</p>
      <div>
        <FiPlus className={cn("transition-all duration-500 ", isActive && "rotate-45")} size={26} />
      </div>
    </button>
    <Collapse isOpened={isActive}>
      <div
        className="text-dark-teal pt-3 list-disc font-sat font-normal text-base leading-[150%]"
        dangerouslySetInnerHTML={{ __html: answer }}
      ></div>
    </Collapse>
  </div>
);

export default function FaqArea() {
  const [activeTab, setActiveTab] = useState(0);
  const [activeCollapse, setActiveCollapse] = useState(0);

  const { user } = useAuth();

  // toggle collapse
  const toggleCollapse = (i) => {
    setActiveCollapse((prev) => (prev === i ? null : i));
  };

  // Dynamically filter tabs based on user role
  const filteredTabs =
    user && user.role
      ? tabs.filter((tab, index) => {
        if (user.role === "PARENT" && index === 0) return true;
        if (user.role === "SURROGATE" && index === 1) return true;
        if (user.role === "AGENCY" && index === 2) return true;
        return false;
      })
      : tabs;

  // Dynamically filter faq data based on user role
  const filteredFaqData =
    user && user.role
      ? faqData.filter((faq, index) => {
        if (user.role === "PARENT" && index === 0) return true;
        if (user.role === "SURROGATE" && index === 1) return true;
        if (user.role === "AGENCY" && index === 2) return true;
        return false;
      })
      : faqData;

  return (
    <section className="pt-3 pb-6 md:pt-0 md:pb-12 mt-[60px] md:mt-[60px]">
      <div className="container">
        <div className="w-full md:w-10/12 lg:w-8/12 mx-auto py-3 md:py-[46px] space-y-6 md:space-y-8">
          <div className="space-y-3 text-center">
            <p className="text-sm md:text-base font-bold font-sat leading-[150%] text-coral-red uppercase">FAQS</p>
            <h3 className="text-dark-teal font-cab text-4xl md:text-5xl leading-[120%] md:leading-[150%] font-semibold">Frequently Asked Questions</h3>
            <p className="text-ui-gray-400 text-base md:text-lg font-medium font-sat">
              If you can’t find the answer you are looking for here, please{" "}
              <Link className="text-coral-red text-sat" href="/contact">
                contact us
              </Link>
            </p>
          </div>
          <div className="flex items-center gap-2 justify-center">
            {filteredTabs.map((item, i) => (
              <TabButton
                key={i}
                isActive={activeTab === i}
                onClick={() => {
                  setActiveTab(i);
                  setActiveCollapse(0);
                }}
              >
                {item}
              </TabButton>
            ))}
          </div>
          <div className="space-y-4 md:space-y-6 pt-2 md:pt-0">
            {filteredFaqData[activeTab]?.map((item, i) => (
              <FaqItem
                key={i}
                question={item.question}
                answer={item.answer}
                isActive={activeCollapse === i}
                onToggle={() => toggleCollapse(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
