import CardTheme1 from "../cards/card-theme-1";

export default function Whyus({ data, minHeadline, headline }) {
  return (
    <>
      <section className="md:py-[60px] py-10">
        <div className="container">
          <div className="space-y-11 md:space-y-16 lg:space-y-[84px]">
            <div className="space-y-3 text-center py-2 md:py-0">
              <p className="text-sm md:text-base font-bold text-coral-red uppercase font-sat leading-[150%] ">
                {minHeadline}
              </p>
              <h2 className="text-dark-teal text-4xl md:text-5xl font-cab leading-[120%] font-extrabold">
                {headline}</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
              {/* trust us start */}
              {data?.map((item, i) => (
                <CardTheme1 key={`${item.id}-${i}`} data={item} />
              ))}
              {/* trust us end */}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
