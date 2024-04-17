"use client"
import 'swiper/css';
import 'swiper/css/pagination';
import { Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/swiper-bundle.css';

const SwiperCarousel = ({ images, autoplayDelay = 2500, clickablePagination = true }: any) => {
  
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
        images?.map((data: any, index: any) => {
          console.log('data', data)
            return (
              <SwiperSlide key={index}>
                <img src={data?.url} alt="Product Gallery" />            
              </SwiperSlide>
            );
          }
        )}

    </Swiper>
  )
}

export default SwiperCarousel