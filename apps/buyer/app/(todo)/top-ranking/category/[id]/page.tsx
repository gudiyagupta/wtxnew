
'use client';
import { useEffect, useState, ChangeEvent } from 'react';
import { useQuery } from '@apollo/client';
import { TopRankings } from '../../../../../graphql/queries';
import { ProductCard1 } from '../../../../../components/cards/product-card-1';
import { useRouter } from 'next/navigation';
import Loader from '../../../../../components/Loader';
import NoDataFound from '../../../../../components/no-data-found';

interface Params {
  params: { id: string };
  limit?: number;
}

export default function TopRanking({ params: { id }, limit }: Params) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [products, setProducts] = useState<any[]>([]);
  const [subcategoryName, setSubcategoryName] = useState<string>('');

  // Fetch products directly for the given subcategoryId
  const { data, loading } = useQuery(TopRankings, {
    variables: { categoryId: id },
  });

  useEffect(() => {
    if (data?.topRankingProducts?.items?.length) {
      const entry = data.topRankingProducts.items[0];
      setSubcategoryName(entry.categoryName);
      setProducts(entry.products);
    }
  }, [data, id]);

  const filteredProducts = searchTerm
    ? products?.filter(p => p?.name?.toLowerCase().includes(searchTerm?.toLowerCase()))
    : products;

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  return (
    <div className={`container-fluid custom-tab-container mt-15 ${!limit ? 'my-4' : ''} px-7`}>
      <div className="d-flex align-items-center w-100 mb-4">
        <div className="container p-0 m-0 max-width-none">
          <div className="row p-0 m-0">
            <div className="col-lg-8 col-md-6 col-12 p-0 d-flex align-items-center">
              <img
                src="/data/backButton.png"
                alt="back"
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
        ) : filteredProducts?.length > 0 ? (
          <div className="row p-0">
            {filteredProducts?.map(item => (
              <ProductCard1 key={item?.id} item={item} category limit={5} />
            ))}
          </div>
        ) : (
          <NoDataFound type="Data" />
        )}
      </div>
    </div>
  );
}


