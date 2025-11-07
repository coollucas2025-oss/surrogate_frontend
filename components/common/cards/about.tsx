export default function AboutInfo({ data }) {
  return (
    <>
      <div className="space-y-4">
        <h3 className="font-cab text-2xl font-bold leading-[140%] text-[#002D40]">About</h3>
        <div className="ui-shadow py-4 px-4 md:px-6 md:py-6 rounded-lg space-y-6 md:space-y-[60px] drop-shadow-lg border-[#F4F4F4] border">
          <p className="text-lg md:text-xl text-[#002D40] font-normal leading-[150%] font-sat whitespace-pre-wrap">{data}</p>
        </div>
      </div>
    </>
  );
}
