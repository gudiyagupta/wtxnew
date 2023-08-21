"use client"
import Layout from '../components/layout/layout';
import Carousel from '../components/carousel/carousel';
import Card from '../components/card/card';
import { SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';
import CardCarousel from '../components/card-carousel/card-carousel';

export default async function Index() {

  interface CardData {
    id: number;
    imageUrl: string;
    category?: string;
    title: string;
    rating?: number;
    price?: number;
    originalPrice?: number;
    discount?: string;
    badgeText?: string;
    priceRange?: string; 
  }
  
  const cardsData1: CardData[] = [
    {
      id: 1,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-1.jpg",
      title: "Haldiram's Sev Bhujia",
      price: 18
      
    },
    {
      id: 2,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-2.jpg",
      title: "NutriChoice Digestive",
      price: 24
    
    },
    {
      id: 3,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-3.jpg",
      title: "Cadbury 5 Star Chocolate",
      price: 32
    },
    {
      id: 4,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-4.jpg",
      title: "Onion Flavour Potato", 
      price: 3  
    }]


 const cardsData2: CardData[]  = [   
    {
      id: 5,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-5.jpg",     
      title: "Salted Instant Popcorn",     
      price: 13
    },
    {
      id: 6,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-6.jpg",
      title: "Blueberry Greek Yogurt",     
      price: 18
      
    },
    {
      id: 7,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-8.jpg",      
      title: "Kellogg's Original Cereals",
      price: 32
    },
    {
      id: 8,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-9.jpg",     
      title: "Slurrp Millet Chocolate",
      price: 3
    }  
  ];

  const popularProducts: CardData[] = [
    {
      id: 1,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-1.jpg",
      category: "Snack & Munchies",
      title: "Haldiram's Sev Bhujia",
      rating: 4.5,
      price: 18,
      badgeText: "Sale"
    },
    {
      id: 2,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-2.jpg",
      category: "Bakery & Biscuits",
      title: "NutriChoice Digestive",
      rating: 4.5,
      price: 24,
      discount: "30%"
    },
    {
      id: 3,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-3.jpg",
      category: "Bakery & Biscuits",
      title: "Cadbury 5 Star Chocolate",
      rating: 5,
      priceRange: '$32 - $42',
    },
    {
      id: 4,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-4.jpg",
      category: "Snack & Munchies",
      title: "Onion Flavour Potato",
      rating: 3.5,
      price: 3,
      badgeText: "Hot"
    },
    {
      id: 5,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-5.jpg",
      category: "Instant Food",
      title: "Salted Instant Popcorn",
      rating: 4.5,
      priceRange: '$13 - $18',
    },
    {
      id: 6,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-6.jpg",
      category: "Dairy, Bread & Eggs",
      title: "Blueberry Greek Yogurt",
      rating: 4.5,
      price: 18,
      badgeText: "Sale",
      discount: "25%"
    },
    {
      id: 7,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-8.jpg",
      category: "Instant Food",
      title: "Kellogg's Original Cereals",
      rating: 4,
      price: 32,
    },
    {
      id: 8,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-9.jpg",
      category: "Snack & Munchies",
      title: "Slurrp Millet Chocolate",
      rating: 4.5,
      price: 3
    },
    {
      id: 9,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-10.jpg",
      category: "Dairy, Bread & Eggs",
      title: "Amul Butter - 500 g",
      rating: 3.5,
      price: 13
    },
    {
      id: 10,
      imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-2.jpg",
      category: "Bakery & Biscuits",
      title: "NutriChoice Digestive",
      rating: 4.5,
      price: 24,
      discount: "30%"
    },
  ];

  return (
    <Layout>
      <Carousel />

    {/* Trending product starts */}
      <div className="row my-5 d-flex">
        <div className="col-sm-6 mb-3 mb-sm-0">
          <div className="card">
            <div className="card-body">
              <CardCarousel title="New Arrivals">
                <div className="d-flex gap-1">
                {popularProducts.map((data, index) =>(
                  <SwiperSlide key={data.id}>
                    <Card imageUrl={data.imageUrl} title={data.title} price={data.price}/>
                  </SwiperSlide>
                ))}
                </div>
              </CardCarousel>
            </div>
          </div>
        </div>

        <div className="col-sm-6">
          <div className="card">
            <div className="card-body">
              <CardCarousel title="Top Ranking Products">
                <div className="d-flex gap-1">
                {popularProducts.map((data, index) =>(
                  <SwiperSlide key={data.id}>
                    <Card imageUrl={data.imageUrl} title={data.title} price={data.price}/>
                  </SwiperSlide>
                ))}
                </div>
              </CardCarousel>
            </div>
          </div>
        </div>

      </div>
    {/* Trending product ends */}
        
      <CardCarousel title="Trending">
        {popularProducts?.map((data: any) =>(
          <SwiperSlide key={data.id}>
            <Card imageUrl={data.imageUrl} title={data.title} price={data.price}/>
          </SwiperSlide>
        ))}
      </CardCarousel>
           

    {/* Popular product starts */}
    <div style={{margin: "4rem 0 4rem 0"}}>
        <div className="row" >
          <div className="col-12 mb-6">
            <h3 className="mb-0">Popular Products</h3>
          </div>
        </div>
        <div className="row g-4 row-cols-lg-5 row-cols-2 row-cols-md-3">
          {popularProducts.map((data, index) => (
            <Card 
              key={data.id}
              imageUrl={data.imageUrl}
              category={data.category}
              title={data.title}
              rating={data.rating}
              price={data.price}
              originalPrice={data.originalPrice}
              discount={data.discount}
              badgeText={data.badgeText} 
              priceRange={data.priceRange}
              />
          ))}
        </div>
        </div>
    {/* Popular product ends */}

    {/* Features start*/}
      <section className="my-lg-14 my-8">
        <div className="container">
          <div className="row">
            <div className="col-md-6 col-lg-3">
              <div className="mb-8 mb-xl-0">
                <div className="mb-6"><img src="https://freshcart.codescandy.com/assets/images/icons/clock.svg" alt="feature-image" /></div>
                <h3 className="h5 mb-3">
                  10 minute grocery now
                </h3>
                <p>Get your order delivered to your doorstep at the earliest from FreshCart pickup stores near you.</p>
              </div>
            </div>
            <div className="col-md-6  col-lg-3">
              <div className="mb-8 mb-xl-0">
                <div className="mb-6"><img src="https://freshcart.codescandy.com/assets/images/icons/gift.svg" alt="feature-image" /></div>
                <h3 className="h5 mb-3">Best Prices &amp; Offers</h3>
                <p>Cheaper prices than your local supermarket, great cashback offers to top it off. Get best pricess &amp;
                  offers.
                </p>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="mb-8 mb-xl-0">
                <div className="mb-6"><img src="https://freshcart.codescandy.com/assets/images/icons/package.svg" alt="feature-image" /></div>
                <h3 className="h5 mb-3">Wide Assortment</h3>
                <p>Choose from 5000+ products across food, personal care, household, bakery, veg and non-veg &amp; other
                  categories.</p>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="mb-8 mb-xl-0">
                <div className="mb-6"><img src="https://freshcart.codescandy.com/assets/images/icons/refresh-cw.svg" alt="feature-image" /></div>
                <h3 className="h5 mb-3">Easy Returns</h3>
                <p>Not satisfied with a product? Return it at the doorstep &amp; get a refund within hours. No questions asked
                  <a href="#!">policy</a>.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

    {/* Features end*/}

    </Layout>
  );
}
