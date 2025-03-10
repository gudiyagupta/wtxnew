'use client';
import { useQuery } from '@apollo/client';
import {
  LIST_PRODUCT_CATEGORIES,
  PRODUCT_SUBCATEGORIES_BY_PRODUCT_CATEGORY_ID,
} from 'apps/buyer/graphql/queries';
import { useEffect, useState } from 'react';

interface CategoryDropdownProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function CategoryDropdown({ isOpen, onToggle }: CategoryDropdownProps) {
  const [categoryId, setCategoryId] = useState<string | null>(null);

  // Fetch categories
  const { data: productCategories, loading: categoriesLoading } = useQuery(
    LIST_PRODUCT_CATEGORIES,
    {
      variables: {
        input: {
          // limit: 100,
        },
      },
    }
  );
  console.log('productCategories', productCategories);

  // Fetch subcategories based on selected category
  const {
    data: subCategoriesData,
    loading: subcategoriesLoading,
    refetch,
  } = useQuery(PRODUCT_SUBCATEGORIES_BY_PRODUCT_CATEGORY_ID, {
    variables: { productCategoryId: categoryId },
    skip: !categoryId, // Skip query if no category is selected
  });

  useEffect(() => {
    if (categoryId) {
      refetch();
    }
  }, [categoryId, refetch]);
  console.log('subCategoriesData', subCategoriesData);

  return (
    <div className="dropdown subcat-dropdown">
      <button
        onClick={onToggle}
        className="btn btn-dark d-flex align-items-center fw-medium"
        type="button"
        aria-expanded={isOpen ? 'true' : 'false'}
      >
        Categories
      </button>

      <div
        className={`dropdown-menu dropdown-menu-start ${isOpen ? 'show' : ''}`}
        style={{ minWidth: '250px', maxHeight: 'auto' }}
        // style={{ minWidth: '250px', maxHeight: '300px', overflowY: 'auto' }}
      >
        <ul className="list-unstyled m-0">
          {categoriesLoading ? (
            <li className="dropdown-item">Loading categories...</li>
          ) : (
            productCategories?.listProductCategories?.items
              ?.slice(0, 18)
              ?.map((category: any) => (
                <li
                  key={category.id}
                  className="dropdown-item d-flex justify-content-between"
                  onMouseEnter={() => setCategoryId(category.id)}
                >
                  <div className="d-flex align-items-center">
                    {/* <img
                      src={category.image}
                      alt={category.name}
                      className="rounded-circle me-2"
                      width="32"
                    /> */}
                    <span>{category.name}</span>
                  </div>

                  <div
                    className="dropdown-menu position-absolute top-0  custom-start ms-1 shadow"
                    style={{
                      display: categoryId === category.id ? 'block' : 'none',
                      maxWidth: '200px',
                    }}
                  >
                    <ul className="list-unstyled m-0">
                      {subcategoriesLoading ? (
                        <li className="dropdown-item">Loading...</li>
                      ) : (
                        subCategoriesData?.productSubCategoriesByProductCategoryId?.items?.map(
                          (subcategory: any) => (
                            <li key={subcategory.id}>
                              <a
                                href={`/sub-category/${subcategory.id}`}
                                className="dropdown-item"
                              >
                                {subcategory.name}
                              </a>
                            </li>
                          )
                        )
                      )}
                    </ul>
                  </div>
                  {/* )} */}
                </li>
              ))
          )}
        </ul>
      </div>
    </div>
  );
}
