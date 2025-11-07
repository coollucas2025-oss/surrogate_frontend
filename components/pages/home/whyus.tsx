import { whyus1 } from "@/data/data";
import CardTheme1 from "@/components/common/cards/card-theme-1";

export default function Whyus() {
  return (
    <>
      <section className="py-0 md:py-[70px]">
        <div className="container">
          <div className="space-y-14 bg-ui-gray-200 rounded-xl py-[40px] md:py-[46px] px-4 md:px-6">
            <div className="space-y-3 text-center py-0 md:py-0">
              <p className="text-sm md:text-base font-bold text-coral-red uppercase font-sat leading-[150%]">WHY US?</p>
              <h2 className="text-4xl md:text-5xl font-cab text-[#002D40] leading-[120%] font-bold">
                What Sets Us Apart</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:pb-5">
              {whyus1?.map((item, i) => (
                <CardTheme1 key={i} data={item} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
