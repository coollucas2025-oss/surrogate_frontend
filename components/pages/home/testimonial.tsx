"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css/pagination";
import { testimonial1 } from "@/data/data";
import { Navigation, Autoplay } from "swiper/modules";
import { IoMdStar } from "react-icons/io";
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";

export default function Testimonial() {
  return (
    <>
      <section className="py-10 md:py-[60px]">
        <div className="container">
          <div className="md:space-y-14 space-y-10 md:py-[46px]">
            <div className="space-y-3 text-center py-6 md:py-0">
              <p className="text-sm md:text-base font-bold text-[#FF414D] uppercase font-sat leading-[150%]">
                TESTIMONIALS
              </p>

              <h2 className="text-[#002D40] text-4xl md:text-5xl font-cab font-extrabold leading-[120%]">
                What Our Users Say
              </h2>
              <p className="text-base md:text-lg text-[#002D40] leading-[150%] font-sat font-normal">
                Don’t just take our word for it. Here’s what others have to say!

              </p>
            </div>
            <div>
              <Swiper
                spaceBetween={32}
                autoplay={{
                  delay: 3000,
                }}
                navigation={{
                  nextEl: ".ui-next",
                  prevEl: ".ui-prev",
                }}
                modules={[Navigation, Autoplay]}
                loop={true}
                className="!pb-10 !pt-2 !px-2"
                breakpoints={{
                  0: {
                    slidesPerView: 1,
                  },
                  768: {
                    slidesPerView: 2,
                  },
                  992: {
                    slidesPerView: 3,
                  },
                }}
              >
                {testimonial1?.map((item, i) => (
                  <SwiperSlide key={i}>
                    <div className="p-6 shadow-[0px_4px_12px_0px_rgba(0,0,0,0.10)] rounded-xl space-y-2 md:space-y-6 h-[420px] md:h-[431px] lg:h-[512px] xl:h-[380px] flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="flex items-center text-ui-yellow text-[20px]">
                          <IoMdStar size={30} />
                          <IoMdStar size={30} />
                          <IoMdStar size={30} />
                          <IoMdStar size={30} />
                          <IoMdStar size={30} />
                        </div>
                        <p className="pb-5 text-lg text-[#002D40] leading-[150%] font-sat font-normal">{item.comment}</p>
                      </div>
                      <div>
                        <h3 className="text-base text-[#002D40] font-bold leading-[150%] font-sat">
                          {item.name}
                        </h3>
                        <p className="text-lg text-[#002D40] leading-[150%] font-sat font-normal">{item.location}</p>
                      </div>
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
              <div className="flex items-center justify-center lg:justify-between gap-4">
                <button className="ui-prev" aria-label="Previous testimonial">
                  <FaArrowLeft />
                </button>
                <button className="ui-next" aria-label="Next testimonial">
                  <FaArrowRight />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
