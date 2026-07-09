'use client';
import { useState, useEffect } from 'react';
// import axios from 'axios'; // Import Axios (direct Elasticsearch call replaced with GraphQL)
import { searchProducts } from 'apps/buyer/utils/elasticsearch';
import './ProductSlider.css';

export default function ProductSlider() {
  // Direct Elasticsearch endpoint (NEXT_PUBLIC_PRODUCT_ELASTIC_SEARCH_BASE_URL) is no longer
  // used here — the product names for the rotating placeholder animation now come from the
  // searchProductsElastic GraphQL API. Behaviour/output is unchanged (10 product names).
  // const SearchUrl = `${process.env.NEXT_PUBLIC_PRODUCT_ELASTIC_SEARCH_BASE_URL}`;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [products, setProducts] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(false);

  // const token = Buffer.from(
  //   `${process.env.NEXT_PUBLIC_USER_NAME}:${process.env.NEXT_PUBLIC_USER_PASSWORD}`,
  //   'utf8'
  // ).toString('base64');

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        // Elasticsearch match_all replaced by searchProductsElastic GraphQL. An empty search
        // query returns active products (size 10), matching the previous slider data.
        const { products: fetched } = await searchProducts('', { size: 10 });
        const fetchedProducts = (fetched || []).map(
          (item: { id?: string; _id?: string; name?: string }) => ({
            id: item?.id || item?._id || '',
            name: item?.name || '',
          })
        );

        setProducts(fetchedProducts.length > 0 ? fetchedProducts : []);
      } catch (error) {
        console.error('Error fetching products', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    if (products.length > 1) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % products.length);
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [products]);

  return (
    <>
      {products?.length > 0 &&
        products.map((product, index) => (
          <div
            key={product?.id}
            className={`product ${index === currentIndex ? 'animate' : ''}`}
          >
            {product?.name}
          </div>
        ))}
    </>
  );
}
