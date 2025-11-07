"use client";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

import { Pagination, Autoplay } from "swiper/modules";

export default function Slider() {
  const imgs = [
    "/images/register/img-1.png",
    "/images/register/img-2.png",
    "/images/register/img-3.png",
  ];

  return (
    <>
      <div className="relative">
        <Swiper
          pagination={{
            el: ".ui-pagination",
            clickable: true,
          }}
          autoplay={{
            delay: 2000,
          }}
          modules={[Pagination, Autoplay]}
          className="h-screen"
        >
          {imgs?.map((item, i) => (
            <SwiperSlide key={item}>
              <Image
                height={0}
                width={0}
                sizes="100vw"
                priority={i === 0} // Prioritize loading of first image
                className="h-full w-full object-cover"
                src={item}
                alt={`Baby image ${i + 1}`}
              />
            </SwiperSlide>
          ))}
        </Swiper>
        <div className="h-[100px] w-full absolute bottom-0 inset-x-0 bg-gradient-to-b to-black from-black/[16%] z-10 grid place-items-center">
          <div className="ui-pagination space-x-3 !w-auto" />
        </div>
      </div>
    </>
  );
}
