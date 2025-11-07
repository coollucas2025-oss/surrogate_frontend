
import Image from "next/image";
import { useState, useEffect } from "react";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";

export default function Gallery({ data }) {
  const [showCarouselModal, setShowCarouselModal] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Carousel functionality
  const openCarousel = (index) => {
    setCurrentImageIndex(index);
    setShowCarouselModal(true);
  };

  const closeCarousel = () => {
    setShowCarouselModal(false);
    setCurrentImageIndex(0);
  };

  const goToPrevious = () => {
    setCurrentImageIndex((prev) =>
      prev === 0 ? data.length - 1 : prev - 1
    );
  };

  const goToNext = () => {
    setCurrentImageIndex((prev) =>
      prev === data.length - 1 ? 0 : prev + 1
    );
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      closeCarousel();
    } else if (event.key === 'ArrowLeft') {
      goToPrevious();
    } else if (event.key === 'ArrowRight') {
      goToNext();
    }
  };

  useEffect(() => {
    if (showCarouselModal) {
      const modalElement = document.querySelector('[data-carousel-modal]') as HTMLElement;
      if (modalElement) {
        modalElement.focus();
      }
    }
  }, [showCarouselModal]);

  return (
    <>
      <div className="space-y-3">
        <h3 className="text-2xl font-bold font-cab leading-[130%]">Gallery</h3>
        <div className="ui-shadow md:px-5 md:py-5 p-7 rounded-lg border border-ui-gray-300">
          <div className="grid grid-cols-2 gap-3">
            {data && data?.length > 0 ? (
              data?.map((item, i) => (
                <div
                  key={item.id}
                  className={`relative h-[140px] w-full ${i === 0 ? "col-span-2" : ""} cursor-pointer group font-sat`}
                  onClick={() => openCarousel(i)}
                >
                  <Image src={item.url} alt="img" width={400} height={300} className="image-fill-cover rounded-lg" />
                  {/* Click to enlarge indicator */}
                  <div className="absolute inset-0 bg-black bg-opacity-0  rounded-lg group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center pointer-events-none">
                    <div className="bg-white bg-opacity-90 rounded-lg px-3 py-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform scale-95 group-hover:scale-100 shadow-lg">
                      <div className="flex items-center space-x-2 text-gray-800">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <span className="text-xs font-medium fotn-sat">Click to enlarge</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p>No gallery images available</p>
            )}
          </div>
        </div>
      </div>

      {/* Carousel Modal */}
      {showCarouselModal && data && data.length > 0 && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
          onClick={closeCarousel}
          onKeyDown={handleKeyDown}
          tabIndex={0}
          data-carousel-modal
        >
          <div className="relative max-w-4xl max-h-full w-full h-full flex items-center justify-center">
            {/* Main Image */}
            <div className="relative w-full h-full flex items-center justify-center">
              <Image
                src={data[currentImageIndex].url}
                alt={`Gallery image ${currentImageIndex + 1}`}
                className="max-w-full max-h-full object-contain"
                width={800}
                height={600}
                quality={95}
                priority={true}
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 80vw, 60vw"
              />
            </div>

            {/* Navigation Arrows */}
            {data.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    goToPrevious();
                  }}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100 text-gray-800 p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
                  aria-label="Previous image"
                >
                  <IoChevronBack size={24} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    goToNext();
                  }}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100 text-gray-800 p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
                  aria-label="Next image"
                >
                  <IoChevronForward size={24} />
                </button>
              </>
            )}

            {/* Image Counter */}
            {data.length > 1 && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white px-4 py-2 rounded-full">
                {currentImageIndex + 1} / {data.length}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
