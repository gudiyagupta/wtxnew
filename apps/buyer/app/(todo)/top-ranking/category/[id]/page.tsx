'use client';

import { useEffect, useState, ChangeEvent } from 'react';
import { useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { TopRankings } from '../../../../../graphql/queries';
import { ProductCard1 } from '../../../../../components/cards/product-card-1';
import Loader from '../../../../../components/Loader';
import NoDataFound from '../../../../../components/no-data-found';

interface PageProps {
  params: {
    id: string;
  };
}

interface Product {
  id: string;
  name: string;
  image?: string;
  unitPrice?: number;
  minQuantity?: number;
  unitType?: string;
}

export default function Page({ params }: PageProps) {
  const { id } = params;
  const router = useRouter();

  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [subcategoryName, setSubcategoryName] = useState('');

  const { data, loading } = useQuery(TopRankings, {
    variables: { categoryId: id },
  });

  useEffect(() => {
    const firstItem = data?.topRankingProducts?.items?.[0];
    if (firstItem) {
      setSubcategoryName(firstItem.categoryName);
      setProducts(firstItem.products || []);
    }
  }, [data]);

  const filteredProducts = searchTerm
    ? products.filter(product =>
        product.name?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : products;

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  return (
    <div className="container-fluid custom-tab-container mt-15 px-7 my-4">
      <div className="d-flex align-items-center w-100 mb-4">
        <div className="container p-0 m-0 max-width-none">
          <div className="row p-0 m-0">
            <div className="col-lg-8 col-md-6 col-12 p-0 d-flex align-items-center">
              <img
                src="/data/backButton.png"
                alt="Back"
                className="back-button1 cursor-pointer"
                onClick={() => router.back()}
              />
              <h2 className="m-0 p-0 ms-2">Top Ranking: {subcategoryName}</h2>
            </div>
            <div className="col-lg-4 col-md-6 col-12 p-0 mt-4 mt-md-0">
              <form className="d-flex justify-content-end" role="search">
                <input
                  className="form-control max-width-none"
                  type="search"
                  placeholder="Search products..."
                  aria-label="Search"
                  value={searchTerm}
                  onChange={handleSearchChange}
                />
              </form>
            </div>
          </div>
        </div>
      </div>

      <div className="container mt-0 p-3 m-0 w-100 mb-10 max-width-none">
        {loading ? (
          <Loader />
        ) : filteredProducts.length > 0 ? (
          <div className="row p-0">
            {filteredProducts.map(product => (
              <ProductCard1 key={product.id} item={product} category limit={5} />
            ))}
          </div>
        ) : (
          <NoDataFound type="Data" />
        )}
      </div>
    </div>
  );
}
