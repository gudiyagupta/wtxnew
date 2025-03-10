'use client';
import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import {
  LIST_PRODUCT_CATEGORIES,
  PRODUCT_SUBCATEGORIES_BY_PRODUCT_CATEGORY_ID,
} from 'apps/buyer/graphql/queries';

interface CategoryDropdownProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function CategoryDropdown({ isOpen, onToggle }: CategoryDropdownProps) {
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [showSubcategories, setShowSubcategories] = useState(false);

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

  // Fetch subcategories
  const {
    data: subCategoriesData,
    loading: subcategoriesLoading,
    refetch,
  } = useQuery(PRODUCT_SUBCATEGORIES_BY_PRODUCT_CATEGORY_ID, {
    variables: { productCategoryId: categoryId },
    skip: !categoryId,
  });

  useEffect(() => {
    if (categoryId) {
      refetch();
      setShowSubcategories(true);
    }
  }, [categoryId, refetch]);

  useEffect(() => {
    if (!isOpen) {
      setCategoryId(null);
      setShowSubcategories(false);
    }
  }, [isOpen]);

  return (
    <div className="dropdown category-dropdown-container">
      <button
        onClick={onToggle}
        className="btn btn-dark d-flex align-items-center fw-medium"
        type="button"
        aria-expanded={isOpen ? 'true' : 'false'}
      >
        Categories
      </button>

      {isOpen && (
        <div className="category-dropdown-container">
          <div className="dropdown-menu main-category-dropdown show">
            <ul className="list-unstyled m-0">
              {categoriesLoading ? (
                <li className="dropdown-item">Loading categories...</li>
              ) : (
                productCategories?.listProductCategories?.items?.map(
                  (category: any) => (
                    <li
                      key={category.id}
                      className="dropdown-item d-flex justify-content-between align-items-center"
                      onMouseEnter={() => setCategoryId(category.id)}
                    >
                      <span>{category.name}</span>
                    </li>
                  )
                )
              )}
            </ul>
          </div>

          {categoryId && showSubcategories && (
            <div className="subcategory-dropdown show">
              <ul className="list-unstyled m-0">
                {subcategoriesLoading ? (
                  <li className="dropdown-item text-wrap">Loading...</li>
                ) : (
                  subCategoriesData?.productSubCategoriesByProductCategoryId?.items?.map(
                    (subcategory: any) => (
                      <li key={subcategory.id}>
                        <a
                          href={`/sub-category/${subcategory.id}`}
                          className="dropdown-item text-wrap"
                        >
                          {subcategory.name}
                        </a>
                      </li>
                    )
                  )
                )}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
