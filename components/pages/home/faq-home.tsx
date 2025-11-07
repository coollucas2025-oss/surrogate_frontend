"use client";
import React, { useState } from "react";
import Link from "next/link";
import { FiPlus } from "react-icons/fi";
import { Collapse } from "react-collapse";
import { cn } from "@/lib/utils";

const FaqHome = () => {
  const [activeCollapse, setActiveCollapse] = useState(0);

  const faqData = [
    {
      question: "What is surrogacy?",
      description:
        "A family-building option where a woman, called a surrogate, carries and delivers a baby for intended parents who are unable to conceive or carry a pregnancy.",
      process: [
        {
          label: "Medical evaluations and psychological screening",
          detail: "following ASRM guidelines",
        },
        { label: "Legal contracts", detail: "outlining responsibilities and compensation" },
        { label: "In Vitro Fertilization (IVF) procedures", detail: "for embryo transfer" },
        { label: "Regular prenatal care", detail: "until delivery" },
      ],
      conclusion:
        "Surrogacy provides a pathway to biological parenthood when pregnancy is not possible or medically safe.",
    },
    {
      question: "Who uses surrogacy?",
      description: "People turn to surrogacy for many personal and medical reasons:",
      reasons: [
        {
          label: "Medical conditions",
          detail:
            "Uterine abnormalities, hysterectomy, high-risk pregnancies, or repeated IVF failures",
        },
        {
          label: "LGBTQ+ families",
          detail: "Gay couples or individuals who require a gestational carrier",
        },
        {
          label: "Single parents",
          detail: "Men who want biological children or women unable to carry a pregnancy",
        },
        {
          label: "International restrictions",
          detail: "Families from countries where surrogacy is limited or banned",
        },
        {
          label: "Career considerations",
          detail: "Situations where pregnancy may be risky or impractical",
        },
      ],
    },
    {
      question: "How much does surrogacy cost?",
      description:
        "In the U.S., the cost of surrogacy ranges from $100,000 to $200,000, depending on location and type of arrangement.",
      breakdown: [
        {
          item: "Surrogate Compensation",
          cost: "$30,000-$50,000",
          note: "Base compensation, excluding additional fees",
        },
        {
          item: "Medical Expenses",
          cost: "$20,000-$50,000",
          note: "IVF, embryo transfer, and prenatal care",
        },
        { item: "Legal Fees", cost: "$5,000-$15,000", note: "Contracts and parental rights" },
        { item: "Agency or Platform Fees", cost: "Varies", note: "Based on services used" },
        {
          item: "Miscellaneous",
          cost: "Varies",
          note: "Travel, insurance, and unexpected medical costs",
        },
      ],
    },
    {
      question: "What are the different types of surrogacy?",
      description: "There are six main types of surrogacy arrangements:",
      types: [
        {
          label: "Gestational surrogacy",
          detail: "Embryo created from intended parents' or donors' genetic material",
        },
        { label: "Traditional surrogacy", detail: "Surrogate uses her own egg" },
        { label: "Agency surrogacy", detail: "Full-service agencies coordinate the process" },
        {
          label: "Independent surrogacy",
          detail: "Direct arrangement between parents and surrogate",
        },
        { label: "Altruistic surrogacy", detail: "No payment beyond medical expenses" },
        { label: "Commercial surrogacy", detail: "Surrogate receives compensation" },
      ],
    },
    {
      question: "How long does surrogacy take?",
      description: "On average, surrogacy takes 15-24 months from matching to birth.",
      timeline: [
        { phase: "Matching phase", duration: "1-6 months", detail: "to find and confirm a match" },
        {
          phase: "Legal and medical preparation",
          duration: "2-4 months",
          detail: "for contracts, screening, and IVF preparation",
        },
        {
          phase: "IVF and embryo transfer",
          duration: "1-3 months",
          detail: "may require multiple attempts",
        },
        { phase: "Pregnancy", duration: "9 months", detail: "from successful implantation" },
        {
          phase: "Legal finalization",
          duration: "1-3 months",
          detail: "post-birth for final documentation",
        },
      ],
      conclusion:
        "Timeframes vary based on medical factors, location, and whether an agency or independent route is used.",
    },
    {
      question: "Is surrogacy legal in Canada?",
      description:
        "In Canada, altruistic surrogacy is legal under the Assisted Human Reproduction Act. Commercial surrogacy (payment beyond expenses) is prohibited.",
      reimbursements: [
        "Medical costs and insurance",
        "Legal and counseling fees",
        "Travel and accommodation",
        "Lost wages with documentation",
        "Maternity clothing and supplements",
      ],
      conclusion: "Consult a lawyer familiar with Canadian reproductive law for specific guidance.",
    },
    {
      question: "Do I need an agency for surrogacy?",
      description:
        "No, many intended parents and surrogates choose independent/private surrogacy, while others prefer the full-service support agencies provide.",
      agencyBenefits: [
        "Screening and matching",
        "Professional coordination",
        "Established legal/medical networks",
        "Ongoing support",
      ],
      privateBenefits: [
        "Lower costs (no agency fees)",
        "Direct communication",
        "Greater control and flexibility",
      ],
    },
    {
      question: "Is surrogacy legal in the United States?",
      description:
        "Surrogacy laws vary significantly by state in the United States, with different regulations and restrictions across jurisdictions.",
      stateCategories: [
        {
          category: "Surrogacy-Friendly States",
          examples:
            "California, Texas, and New York have clear laws that allow gestational surrogacy with enforceable contracts",
        },
        {
          category: "Prohibited or highly restricted states",
          examples:
            "Louisiana, Michigan, Nebraska, Arizona, and Washington, D.C. ban paid surrogacy and may void surrogacy contracts",
        },
        {
          category: "Mixed or limited states",
          examples:
            "Most states fall into this category, where surrogacy is allowed but with certain conditions, such as requiring post-birth adoption or limiting contract enforceability",
        },
      ],
      conclusion:
        "Always consult a reproductive law attorney in your state before beginning the process.",
    },
    {
      question: "What is FindSurrogate.com and how does it work?",
      description:
        "FindSurrogate.com is an online space where intended parents, surrogates, and agencies in the US and Canada can connect directly.",
      howItWorks: [
        "Browse verified profiles",
        "Use advanced filters to find compatible matches",
        "Communicate via secure messaging",
      ],
      conclusion:
        "Whether you're looking for an independent match or want to explore working with agencies, the platform gives you the tools and flexibility to move forward in the way that feels right for you.",
    },
    {
      question: "How is FindSurrogate.com different from traditional surrogacy agencies?",
      description:
        "Unlike traditional surrogacy agencies, FindSurrogate.com is an independent surrogacy matching platform that lets you:",
      platformBenefits: [
        "Connect directly with intended parents or surrogates",
        "Manage your own conversations at your own pace",
        "Avoid middlemen, high agency fees, and unnecessary delays",
        "Access open profiles with full transparency",
        "Share your story, set your preferences, and lay out your terms from the start",
      ],
      conclusion:
        "This way, you stay in control of your journey with confidence and ease every step of the way.",
    },
  ];

  // FAQ item component
  const FaqItem = ({
    question,
    description,
    process,
    reasons,
    breakdown,
    types,
    timeline,
    conclusion,
    reimbursements,
    agencyBenefits,
    privateBenefits,
    stateCategories,
    howItWorks,
    platformBenefits,
    isActive,
    onToggle,
  }) => (
    <div className="bg-white shadow-[0px_2px_6px_2px_rgba(0,0,0,0.10)] p-4 rounded-xl
   hover:bg-ui-gray-100 transition-all duration-500">
      <button
        onClick={onToggle}
        className="flex md:items-center justify-between w-full  
        font-semibold text-lg text-left mb-1"
      >
        <p className="pr-4 font-sat font-medium leading-[150%] text-lg text-[#073E44]">{question}</p>
        <div className="flex-shrink-0">
          <FiPlus
            className={cn("transition-all duration-500 text-[#073E44]", isActive && "rotate-45")}
            size={24}
          />
        </div>
      </button>

      <Collapse isOpened={isActive}>
        <div className="space-y-0 pt-2">
          <p className="text-deep-blue leading-relaxed text-base font-normal font-sat mb-2">{description}</p>

          {/* Process section */}
          {process && (
            <div className="pb-4">
              <p className="font-normal text-deep-blue mb-3 text-base font-sat">The surrogacy process:</p>
              <ul className="space-y-2">
                {process.map((item, i) => (
                  <li key={i} className="flex items-start font-sat">
                    <span className="w-2 h-2 bg-gray-600 rounded-full mt-2 mr-3 flex-shrink-0 font-sat"></span>
                    <span className="font-normal text-deep-blue text-base font-sat">
                      <span>{item.label}:</span> {item.detail}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Reasons section */}
          {reasons && (
            <div>
              <ul className="space-y-2">
                {reasons.map((reason, i) => (
                  <li key={i} className="flex items-start">
                    <span className="w-2 h-2 bg-gray-600 rounded-full mt-2 mr-3 flex-shrink-0 font-sat"></span>
                    <span className="font-normal text-deep-blue text-base font-sat">

                      <span>{reason.label}:</span> {reason.detail}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Cost breakdown */}
          {breakdown && (
            <div className="pb-4">
              <p className="font-normal text-deep-blue mb-3 text-base">Breakdown of costs:</p>
              <div className="space-y-3">
                {breakdown.map((item, i) => (
                  <div key={i} className="border-l-4 border-bright-turquoise pl-4 py-1">
                    <div className="flex justify-between items-start font-sat">
                      <span className="font-medium text-deep-blue text-sm font-sat">{item.item}</span>
                      <span className="font-bold text-bright-turquoise text-base font-sat">{item.cost}</span>
                    </div>
                    <p className="text-gray-500 text-xs mt-1 font-sat">{item.note}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Types section */}
          {types && (
            <div>
              <ul className="space-y-2">
                {types.map((type, i) => (
                  <li key={i} className="flex items-start">
                    <span className="w-2 h-2 bg-gray-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span className="font-normal text-deep-blue text-base font-sat">
                      <span>{type.label}:</span> {type.detail}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Timeline section */}
          {timeline && (
            <div className="pb-4">
              <div className="space-y-3">
                {timeline.map((item, i) => (
                  <div key={i} className="border-l-4 border-bright-turquoise pl-4 py-1">
                    <div className="flex justify-between items-start">
                      <span className="font-medium text-deep-blue text-base">{item.phase}</span>
                      <span className="font-bold text-bright-turquoise text-base">{item.duration}</span>
                    </div>
                    <p className="text-gray-500 text-xs mt-1">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reimbursements section */}
          {reimbursements && (
            <div className="pb-4">
              <p className="font-normal text-deep-blue mb-3 text-base font-sat">
                Permitted reimbursements include:
              </p>

              <ul className="space-y-2">
                {reimbursements.map((item, i) => (
                  <li key={i} className="flex items-start">
                    <span className="w-2 h-2 bg-gray-600 rounded-full mt-2 mr-3 flex-shrink-0 font-sat"></span>
                    <span className="font-normal text-deep-blue text-base font-sat">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Agency benefits section */}
          {agencyBenefits && (
            <div className="pb-4">
              <p className="font-normal text-deep-blue mb-3 text-base font-sat">
                Agency-assisted surrogacy:
              </p>
              <ul className="space-y-2 ">
                {agencyBenefits.map((item, i) => (
                  <li key={i} className="flex items-start">
                    <span className="w-2 h-2 bg-gray-600 rounded-full mt-2 mr-3 flex-shrink-0 font-sat"></span>
                    <span className="font-normal text-deep-blue text-base font-sat">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Private benefits section */}
          {privateBenefits && (
            <div className="pb-4">
              <p className="font-normal text-deep-blue mb-3 text-base font-sat">Private surrogacy:</p>
              <ul className="space-y-2">
                {privateBenefits.map((item, i) => (
                  <li key={i} className="flex items-start">
                    <span className="w-2 h-2 bg-gray-600 rounded-full mt-2 mr-3 flex-shrink-0 font-sat"></span>
                    <span className="font-normal text-deep-blue text-base font-sat">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* State categories section */}
          {stateCategories && (
            <div className="pb-4">
              <ul className="space-y-2">
                {stateCategories.map((item, i) => (
                  <li key={i} className="flex items-start font-sat">
                    <span className="w-2 h-2 bg-gray-600 rounded-full mt-2 mr-3 flex-shrink-0 font-sat"></span>
                    <span className="font-normal text-deep-blue text-base font-sat">
                      <span>{item.category}:</span> {item.examples}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* How it works section */}
          {howItWorks && (
            <div className="pb-4">
              <p className="font-normal text-deep-blue mb-3 text-base font-sat">Here is how it works:</p>
              <ul className="space-y-2">
                {howItWorks.map((item, i) => (
                  <li key={i} className="flex items-start">
                    <span className="w-2 h-2 bg-gray-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span className="font-normal text-deep-blue text-base font-sat">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Platform benefits section */}
          {platformBenefits && (
            <div className="pb-4">
              <ul className="space-y-2">
                {platformBenefits.map((item, i) => (
                  <li key={i} className="flex items-start">
                    <span className="w-2 h-2 bg-gray-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span className="font-normal text-deep-blue text-base font-sat">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Conclusion */}
          {conclusion && (
            <p className="font-normal text-deep-blue font-sat  text-base  border-t border-gray-200 pt-3 mt-4">
              {conclusion}
            </p>
          )}
        </div>
      </Collapse>
    </div>
  );

  // Toggle collapse
  const toggleCollapse = (i) => {
    setActiveCollapse((prev) => (prev === i ? null : i));
  };

  return (
    <section className="py-12">
      <div className="container mx-auto px-4">
        <div className="w-full md:w-10/12 lg:w-8/12 mx-auto py-3 md:py-[36px] space-y-8">
          <div className="space-y-3 text-center">
            <p className="text-base font-bold text-[#FF414D] uppercase font-sat leading-[150%]">
              YOUR SURROGACY QUESTIONS ANSWERED
            </p>
            <h2 className="text-[#002D40] text-4xl md:text-5xl font-cab font-extrabold leading-[120%]">
              Understanding Surrogacy
            </h2>
            <p className="text-base md:text-lg text-[#002D40] leading-[150%] font-sat font-normal ">
              Get comprehensive information about surrogacy, costs, timelines, and processes
            </p>
          </div>

          {/* FAQ Content - No tabs, all content displayed */}
          <div className="space-y-6">
            {faqData.map((item, i) => (
              <FaqItem
                key={i}
                question={item.question}
                description={item.description}
                process={item.process}
                reasons={item.reasons}
                breakdown={item.breakdown}
                types={item.types}
                timeline={item.timeline}
                conclusion={item.conclusion}
                reimbursements={item.reimbursements}
                agencyBenefits={item.agencyBenefits}
                privateBenefits={item.privateBenefits}
                stateCategories={item.stateCategories}
                howItWorks={item.howItWorks}
                platformBenefits={item.platformBenefits}
                isActive={activeCollapse === i}
                onToggle={() => toggleCollapse(i)}
              />
            ))}
          </div>

          {/* Call to Action */}
          <div className="text-center pt-4">
            <p className="text-gray-600 font-sat text-base font-normal leading-[120%]">
              Have more questions?{" "}
              <Link href="/faqs" className="text-bright-turquoise text-base font-sat hover:text-bright-turquoise/80 font-medium underline">
                View our complete FAQ section
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FaqHome;
