'use client';
import React, { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import { NewArrivalsCard } from '../cards/NewArrivalsCard';
import { LIST_PRODUCT_CATEGORIES } from '../../graphql/queries/index';
import { FiArrowUpRight } from "react-icons/fi";

export default function NewArrivalProducts(props: any) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Fetch categories for mapping IDs to names
  const { data: productCategories } = useQuery(LIST_PRODUCT_CATEGORIES, {
    variables: {
      input: {
        filter: {
          // active: true,
        },
      },
    },
  });

  // Helper function to get category name by ID
  const getCategoryName = (categoryId: string) => {
    const categories = productCategories?.listProductCategories?.items || [];
    const category = categories.find((cat: any) => cat.id === categoryId);
    return category?.name;
  };

  // Helper function to get subcategory name by ID
  const getSubCategoryName = (subCategoryId: string) => {
    const categories = productCategories?.listProductCategories?.items || [];
    for (const category of categories) {
      const subCategory = category.productSubCategories?.find(
        (subCat: any) => subCat.id === subCategoryId
      );
      if (subCategory) {
        return subCategory.name;
      }
    }
    return null;
  };

  useEffect(() => {
    const fetchElasticProducts = async () => {
      setLoading(true);
      try {
        const graphqlEndpoint =
          process.env.NODE_ENV === 'development'
            ? process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_DEV
            : process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_PROD;

        const gqlQuery = `
          query SearchProductsElastic($input: ProductSearchInput!) {
            searchProductsElastic(input: $input) {
              products
              totalHits
            }
          }
        `;

        const response = await fetch(graphqlEndpoint as string, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            query: gqlQuery,
            variables: {
              input: {
                searchQuery: '',
                from: 0,
                size: props?.limit || 10,
              },
            },
          }),
        });

        const json = await response.json();
        const products = json.data?.searchProductsElastic?.products || [];
        setData(products);
      } catch (err) {
        console.error('ElasticSearch Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchElasticProducts();
  }, [props?.limit]);

  return (
    <>
      {loading ? (
        <div className="row">
          {Array.from({ length: props?.limit || 4 }).map((_, i) => (
            <div key={i} className="col-lg-3 col-md-6 col-12 mb-4">
              <div className="new-arrivals-card-skeleton">
                <div className="skeleton-image"></div>
                <div className="skeleton-content">
                  <div className="skeleton-line skeleton-title"></div>
                  <div className="skeleton-line skeleton-category"></div>
                  <div className="skeleton-line skeleton-price"></div>
                  <div className="skeleton-line skeleton-min-order"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        data?.length > 0 && (
          <>
            <div className="d-flex mx-3 justify-content-between mt-10">
              <h2 className="p-0 mb-5">New Arrivals</h2>
              <a className="text-primary mb-4" href="/new-arrivals">
                <u className="fw-bold py-1 py-md-3 text-decoration-none">
                  View All <FiArrowUpRight size={20} />
                </u>
              </a>
            </div>
            <div className={`container-fluid ${!props?.limit && 'my-5'}`}>
              <div className="row">
                {data
                  ?.slice(0, props?.limit || 4)
                  ?.map((p: any, index: number) => {
                    // Define different background colors for each card
                    const cardColors = [
                      '#FADCDC',
                      '#F5E8F3', 
                      '#E6F4E8', 
                      '#F0F0F0', 
                    ];
                    
                    // Get category and subcategory names
                    const categoryName = getCategoryName(p.productCategoryId);
                    const subCategoryName = getSubCategoryName(p.productSubCategoryId);
                    
                    // Build category display string
                    const categoryDisplay = categoryName && subCategoryName 
                      ? `${categoryName}, ${subCategoryName}` 
                      : categoryName || subCategoryName || undefined;

                    return (
                      <div key={p.id} className="col-lg-3 col-md-6 col-12 mb-4">
                        <NewArrivalsCard
                          id={p.id}
                          image={p.image}
                          title={p.name}
                          category={categoryDisplay}
                          currentPrice={p?.discountedPrice}
                          originalPrice={p?.unitPrice}
                          minOrder={p.minQuantity ? `Min. order - ${p.minQuantity}` : ''}
                          rating={p.rating || p.averageRating}
                          href={`/product/${p.id}`}
                          unitType={p.unitType}
                          cardColor={cardColors[index % cardColors.length]}
                        />
                      </div>
                    );
                  })}
              </div>
            </div>
          </>
        )
      )}
    </>
  );
}
