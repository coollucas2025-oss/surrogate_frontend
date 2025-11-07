export default function Whoweare({ minHeadline, headline, data }) {
  return (
    <>
      <section className="md:py-[60px] py-10">
        <div className="container">
          <div className="bg-[#EAECF0] py-[30px] rounded-xl space-y-[10px] px-[clamp(0.75rem,-2.723rem+14.2484vw,14.375rem)]">
            <div className="space-y-3 text-center">
              <p className="text-sm md:text-base font-bold text-coral-red uppercase font-sat leading-[150%]">
                {minHeadline}
              </p>
              <h2 className="text-[#002D40] text-4xl md:text-5xl font-cab leading-[120%] font-extrabold">
                {headline}</h2>
            </div>
            <div>
              <div className="md:text-center space-y-10">
                {data?.map((item, i) => (
                  <p key={i} className="text-base md:text-lg text-[#002D40] font-sat leading-[150%] text-center md:text-left font-normal">
                    {item}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
