"use client"
import { SwiperSlide } from 'swiper/react';
import { Swiper } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';
import { Pagination, Navigation } from 'swiper/modules';
import 'swiper/swiper-bundle.css';

const SwiperCarousel = ({ images, autoplayDelay = 2500, clickablePagination = true }) => {
  return (
    <Swiper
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
    >
      {
        images?.map((data: any, index: any) =>
        (
          <SwiperSlide key={index}><img src={data?.url} alt="Product Gallery" /></SwiperSlide>
        ))
      }

    </Swiper>
  )
}

export default SwiperCarousel