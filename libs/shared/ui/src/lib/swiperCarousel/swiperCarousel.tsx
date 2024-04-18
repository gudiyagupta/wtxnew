'use client';
import 'swiper/css';
import 'swiper/css/pagination';
import { Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/swiper-bundle.css';

const SwiperCarousel = ({
  images,
  data,
  autoplayDelay = 2500,
  clickablePagination = true,
}: any) => {
  return (
    // <Swiper
    //   pagination={{
    //     clickable: true,
    //   }}
    //   autoplay={{
    //     delay: 2500,
    //     disableOnInteraction: false,
    //   }}
    //   navigation={true}
    //   modules={[Pagination, Navigation]}
    //   className="mySwiper"
    // >
    //   {
    //     images?.map((data: any, index: any) => {
    //         return (
    //           <SwiperSlide key={index}>
    //             <img src={data?.url} alt="Product Gallery" />
    //           </SwiperSlide>
    //         );
    //       }
    //     )}

    // </Swiper>

    <Swiper
      cssMode={true}
      pagination={{
        clickable: true,
      }}
      autoplay={{
        delay: 2500,
        disableOnInteraction: false,
      }}
      navigation={true}
      modules={[Pagination, Navigation]}
      className="mySwiper"
      // slidesPerView={4}
      spaceBetween={5}
      breakpoints={{
        576: {
          slidesPerView: 1,
          spaceBetween: 10,
        },
        640: {
          slidesPerView: 2,
          spaceBetween: 10,
        },
        768: {
          slidesPerView: 3,
          spaceBetween: 10,
        },
        1024: {
          slidesPerView: 4,
          spaceBetween: 10,
        },
      }}
    >
      {data?.map((data: any, index: any) => {
        return (
          <SwiperSlide key={index}>
            <div>
              <img
                src={data?.image}
                alt="Product Gallery"
                className="more-product-images mb-3"
              />
              <div className="parent-element">
                <div className="text-truncate-container">
                  <p className="text-truncate text-start fs-6">
                    {data?.description}
                  </p>
                </div>
                <p className="fw-bold text-start">${data?.unitPrice}</p>
                <p className="fs-6 text-start">
                  Min. order: {data?.stock} {data?.unitType}
                </p>
              </div>
            </div>
          </SwiperSlide>
        );
      })}
    </Swiper>
  );
};

export default SwiperCarousel;
