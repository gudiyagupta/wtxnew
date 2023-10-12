/* eslint-disable*/
"use client"
import Layout from 'apps/buyer/components/PublicLayout/PublicLayout';
import styles from './page.module.css';
import Carousel from 'apps/buyer/components/carousel/carousel';
import Card from 'apps/buyer/components/card/card';
import { useState } from 'react';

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
}

const cardsData: CardData[] = [
  {
    id: 1,
    imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-1.jpg",
    category: "Snack & Munchies",
    title: "Haldiram's Sev Bhujia",
    rating: 4.5,
    price: 18,
    originalPrice: 24,
    badgeText: "Sale"
  },
  {
    id: 2,
    imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-2.jpg",
    category: "Bakery & Biscuits",
    title: "NutriChoice Digestive",
    rating: 4.5,
    price: 24,
    originalPrice: 35,
    discount: "30%"
  },
  {
    id: 3,
    imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-3.jpg",
    category: "Bakery & Biscuits",
    title: "Cadbury 5 Star Chocolate",
    rating: 5,
    price: 32,
    originalPrice: 35,
  },
  {
    id: 4,
    imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-4.jpg",
    category: "Snack & Munchies",
    title: "Onion Flavour Potato",
    rating: 3.5,
    price: 3,
    originalPrice: 5,
    badgeText: "Hot"
  },
  {
    id: 5,
    imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-5.jpg",
    category: "Instant Food",
    title: "Salted Instant Popcorn",
    rating: 4.5,
    price: 13,
    originalPrice: 18,
  },
  {
    id: 6,
    imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-6.jpg",
    category: "Dairy, Bread & Eggs",
    title: "Blueberry Greek Yogurt",
    rating: 4.5,
    price: 18,
    originalPrice: 24,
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
    originalPrice: 35,
  },
  {
    id: 8,
    imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-9.jpg",
    category: "Snack & Munchies",
    title: "Slurrp Millet Chocolate",
    rating: 4.5,
    price: 3,
    originalPrice: 5,
  },
  {
    id: 9,
    imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-10.jpg",
    category: "Dairy, Bread & Eggs",
    title: "Amul Butter - 500 g",
    rating: 3.5,
    price: 13,
    originalPrice: 18,
  },
];

/* eslint-disable-next-line */
export interface IdProps { }

function Id(props: IdProps) {
  const [tab, setTab] = useState('Products');
  return (


    <Layout>
      <div className=" mt-8 mb-lg-14 mb-8">
        <div className="container">
          <div className="row gx-10">
            <section className="col-lg-12 col-md-12">
              <div className="card mb-4 bg-light border-0">
                <div className=" card-body p-9">
                  <h2 className="mb-0 fs-1">Name Of Subcategory</h2>
                </div>
              </div>
              <ul className="nav nav-tabs nav-overflow header-tabs">
        <li className="nav-item">
          <div className={`nav-link ${tab === 'Products' && 'active'}`} aria-current="page" onClick={() => { setTab("Products") }}>All Products</div>
        </li>
        <li className="nav-item">
          <div className={`nav-link ${tab === 'Ship' && 'active'}`} onClick={() => { setTab("Ship") }}>Ready To Ship</div>
        </li>
      </ul>
      { tab==="Products" ?
             <>
              <div className="d-lg-flex justify-content-between align-items-center mt-5">
                <div className="mb-3 mb-lg-0">
                  <p className="mb-0"> <span className="text-dark">{cardsData.length} </span> Products found </p>
                </div>
                {/* icon */}
                <div className="d-md-flex justify-content-between align-items-center">
                  <div className="d-flex mt-2 mt-lg-0">
                    <div className="me-2 flex-grow-1">
                      {/* select option */}
                      <select className="form-select">
                        <option selected>Show: 50</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={30}>30</option>
                      </select></div>
                    <div>
                      {/* select option */}
                      <select className="form-select">
                        <option selected>Sort by: Featured</option>
                        <option value="Low to High">Price: Low to High</option>
                        <option value="High to Low"> Price: High to Low</option>
                        <option value="Release Date"> Release Date</option>
                        <option value="Avg. Rating"> Avg. Rating</option>
                      </select></div>
                  </div>
                </div>
              </div>
              {/* CARDS START */}
              <div className="row g-4 row-cols-xl-4 row-cols-lg-3 row-cols-2 row-cols-md-2 mt-2">
                {cardsData.map((data, index) => (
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
                  />
                ))}
              </div>
              {/* CARDS END */}

             </>:
    <>
    <div className="d-lg-flex justify-content-between align-items-center mt-5">
      <div className="mb-3 mb-lg-0">
        <p className="mb-0"> <span className="text-dark">{cardsData.length} </span> Products found </p>
      </div>
      {/* icon */}
      <div className="d-md-flex justify-content-between align-items-center">
        <div className="d-flex mt-2 mt-lg-0">
          <div className="me-2 flex-grow-1">
            {/* select option */}
            <select className="form-select">
              <option selected>Show: 50</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={30}>30</option>
            </select></div>
          <div>
            {/* select option */}
            <select className="form-select">
              <option selected>Sort by: Featured</option>
              <option value="Low to High">Price: Low to High</option>
              <option value="High to Low"> Price: High to Low</option>
              <option value="Release Date"> Release Date</option>
              <option value="Avg. Rating"> Avg. Rating</option>
            </select></div>
        </div>
      </div>
    </div>
    {/* CARDS START */}
    <div className="row g-4 row-cols-xl-4 row-cols-lg-3 row-cols-2 row-cols-md-2 mt-2">
      {cardsData.map((data, index) => (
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
        />
      ))}
    </div>
    {/* CARDS END */}

   </>
}
            </section>
          </div>
        </div>
      </div>

    </Layout>

  );
}

export default Id;
