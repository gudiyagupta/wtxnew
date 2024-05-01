'use client';
import 'swiper/css';
import 'swiper/css/pagination';
import { Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/swiper-bundle.css';
import { ProductCard1 } from '../cards/product-card-1';

const SwiperCarousel = ({
  images,
  data,
  autoplayDelay = 2500,
  clickablePagination = true,
}: any) => {
  return (
    // <Swiper
    //   cssMode={true}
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
    //   spaceBetween={5}
    //   breakpoints={{
    //     576: {
    //       slidesPerView: 1,
    //       spaceBetween: 10,
    //     },
    //     640: {
    //       slidesPerView: 2,
    //       spaceBetween: 10,
    //     },
    //     768: {
    //       slidesPerView: 3,
    //       spaceBetween: 10,
    //     },
    //     1024: {
    //       slidesPerView: 4,
    //       spaceBetween: 10,
    //     },
    //     1200: {
    //       slidesPerView: 5,
    //       spaceBetween: 10,
    //     },
    //   }}
    // >
    //   {data?.map((data: any, index: any) => {
    //     return (
    //       <ProductCard1 key={data} data={data} />
    //     );
    //   })}
    // </Swiper>
    <div className="container max-width-none p-0">
      <div className="row">
        {[1, 2, 3, 4].map(() => {
          return <ProductCard1 key={data} data={data} />;
        })}
      </div>
    </div>
  );
};

export default SwiperCarousel;
