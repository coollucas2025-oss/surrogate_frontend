import { FaCheck } from "react-icons/fa6";

export default function Features({ data }) {
  return (
    <>
      <div className="hidden lg:block w-[302px] h-[600px] bg-dark-teal py-8 px-4
       rounded-xl space-y-8">
        <h5 className="text-white text-center font-cab">Features</h5>
        <ul className="space-y-8">
          {data?.map((item, i) => (
            <li key={i} className="flex gap-3 text-white items-center text-lg font-sat">
              <div className="h-6 w-6 bg-deep-blue rounded-md grid place-items-center text-white flex-shrink-0">
                <FaCheck />
              </div>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
