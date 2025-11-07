import CardTheme2 from "@/components/common/cards/card-theme-2";
import { howItWork1 } from "@/data/data";

export default function Howitwork() {
  return (
    <>
      <section className="py-10 md:py-[90px] bg-[#002D40]">
        <div className="container">
          <div className="space-y-6 md:space-y-8">
            <div className="space-y-3 text-center lg:text-start py-0 md:py-0">
              <p className="text-sm md:text-base font-bold text-[#FF414D] uppercase font-sat leading-[150%]">
                EASILY FIND, CONNECT AND MATCH
              </p>
              <h2 className="text-white text-4xl md:text-5xl font-cab font-extrabold leading-[120%]">
                How It Works
              </h2>
            </div>  
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
              {howItWork1?.map((item, i) => (
                <CardTheme2 key={i} data={item} i={i} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
