'use client';
import { useState, useEffect } from 'react';
import axios from 'axios'; // Import Axios
import './ProductSlider.css';

export default function ProductSlider() {
  const SearchUrl = `${process.env.NEXT_PUBLIC_PRODUCT_ELASTIC_SEARCH_BASE_URL}`;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [products, setProducts] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const token = Buffer.from(
    `${process.env.NEXT_PUBLIC_USER_NAME}:${process.env.NEXT_PUBLIC_USER_PASSWORD}`,
    'utf8'
  ).toString('base64');

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const requestData = {
          query: { match_all: {} }, // Fetch all products (modify if needed)
          from: 0,
          size: 10, // Fetch only 10 items for the slider
        };

        const config = {
          headers: {
            Authorization: `Basic ${token}`,
            'Content-Type': 'application/json',
          },
        };

        const response = await axios.post(SearchUrl, requestData, config);
        const fetchedProducts = response.data.hits.hits.map((hit: any) => ({
          id: hit._id,
          name: hit._source.name,
        }));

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
