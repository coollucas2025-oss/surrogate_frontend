export default function Aleart2({ title, message }) {
  return (
    <>
      <div className="bg-dark-teal p-4 md:py-4 md:px-8 space-y-2 rounded-md">
        <h6 className="text-xl text-white font-cab font-bold leading-[150%]">{title}</h6>
        <p className="text-white font-sat font-medium leading-[150%]">{message}</p>
      </div>
    </>
  );
}
