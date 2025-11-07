import Image from "next/image";

export default function SurrogateStory() {
  return (
    <>
      <section className="py-10 md:py-[60px]">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-20 items-center">
            <div className="space-y-8">
              <div className="space-y-[10px] text-center md:text-left">
                <div className="space-y-3">
                  <p className="font-bold text-coral-red font-sat leading-[150%] text-sm md:text-base">SURROGACY STORIES</p>
                  <h2 className="text-[#002D40] font-cab leading-[120%] font-extrabold text-4xl md:text-5xl">
                    What Is It Like to Be a Surrogate?</h2>
                </div>
                <div className="space-y-6 md:space-y-8">
                  <p className="text-base md:text-lg text-[#002D40] font-sat leading-[150%] font-normal">
                    Becoming a surrogate means giving the gift of life to someone else. When you
                    meet the intended parents, you can sense the challenges they&apos;ve faced in their
                    journey to parenthood, and you have the opportunity to offer your support and
                    assistance. This experience makes you feel truly special, knowing you can help
                    someone in their time of need.
                  </p>
                  <p className="text-base md:text-lg text-[#002D40] font-sat leading-[150%] font-normal">
                    Seeing the joy on the intended parents&apos; faces as they hold their newborn in
                    their arms and fall in love with their child is an indescribable feeling.
                    Knowing that you played a significant part in making their dreams of parenthood
                    come true fills you with immense pride and warmth.
                  </p>
                  <p className="text-base md:text-lg text-[#002D40] font-sat leading-[150%] font-normal">
                    The bond created through this journey is extraordinary, and being a surrogate
                    leaves you with a sense of fulfillment and happiness like no other. It&apos;s an
                    unforgettable and meaningful experience that brings joy to both the intended
                    parents and the surrogate.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 grid-rows-2 gap-[10px]">
              <Image
                height={336.5}
                width={303}
                className="h-full w-full object-cover rounded-xl drop-shadow-lg "
                src="/images/surrogate/surrogate-pregnancy-confirmation.webp"

                alt="Intended mother and surrogate celebrating pregnancy confirmation"
              />
              <Image
                height={303}
                width={336.5}
                className="h-full w-full object-cover rounded-xl drop-shadow-lg "
                src="/images/surrogate/intended-parents-with-surrogate.png"
                alt="Intended parents with gestational surrogate during pregnancy"
              />
              <Image
                height={336.5}
                width={610.91}
                className="h-auto w-full col-span-2 rounded-xl drop-shadow-lg "
                src="/images/surrogate/surrogate-intended-parent-connection.png"
                alt="Joyful surrogate after connecting with intended parents in California"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
