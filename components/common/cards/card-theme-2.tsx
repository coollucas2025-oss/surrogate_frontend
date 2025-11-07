interface CardTheme2Props {
  data: {
    title: string;
    description: string;
  };
  i: number;
}

export default function CardTheme2({ data, i }: CardTheme2Props) {
  return (
    <div className="space-y-[12px]">
      <div className="lg:h-14 h-14 lg:w-14 w-14 bg-deep-blue rounded-xl grid place-items-center ">
        <h3 className="text-white text-xl sm:text-2xl md:text-[29px] font-cab">0{i + 1}</h3>
      </div>
      <h4 className="text-white text-2xl sm:text-3xl md:text-[32px] font-cab leading-[130%]">{data.title}</h4>
      <p className="text-base text-white font-normal font-sat leading-[150%]">{data.description}</p>
    </div>
  );
}
