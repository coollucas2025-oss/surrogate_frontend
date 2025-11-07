import { FaCheck } from "react-icons/fa6";

export default function Features2({ data }) {
  return (
    <>
      <div>
        <ul className="space-y-3 lg:hidden pb-6">
          {data?.map((item, i) => (
            <li key={i} className="flex gap-4 font-sat">
              <div className="mt-1 text-coral-red font-sat">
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
