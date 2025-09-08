'use client';
import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@apollo/client';
import {
  LIST_PRODUCT_CATEGORIES,
  PRODUCT_SUBCATEGORIES_BY_PRODUCT_CATEGORY_ID,
} from 'apps/buyer/graphql/queries';
import { usePathname } from 'next/navigation';
import { ShowHeaderMenu } from 'apps/buyer/utils/constants';

interface CategoryDropdownProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function CategoryDropdown({ isOpen, onToggle }: CategoryDropdownProps) {
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [subCategoryPosition, setSubCategoryPosition] = useState<{
    top: number;
  } | null>(null);
  const pathname = usePathname();
  const categoryRef = useRef<HTMLLIElement | null>(null);

  // Fetch categories
  const { data: productCategories, loading: categoriesLoading } = useQuery(
    LIST_PRODUCT_CATEGORIES,
    {
      variables: {
        input: {
            "filter": {
      "active": true,
      
    }
             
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
    }
  }, [categoryId, refetch]);

  useEffect(() => {
    if (!isOpen) {
      setCategoryId(null);
      setSubCategoryPosition(null);
    }
  }, [isOpen]);

  const handleMouseEnter = (category: any, event: React.MouseEvent) => {
    setCategoryId(category.id);
    if (categoryRef.current) {
      const rect = (event.target as HTMLElement).getBoundingClientRect();
      setSubCategoryPosition({
        top: rect.top - 190,
      });
    }
  };

  return (
    <div className="dropdown category-dropdown-container">
      <button
        onClick={onToggle}
        className={`btn ${
          isOpen ? 'btn-dark' : 'text-dark'
        } fw-medium dropdown-toggle fs-6 px-3 py-2`}
        type="button"
        aria-expanded={isOpen ? 'true' : 'false'}
      >
        Categories
      </button>

      {isOpen && (
        <div className={`category-dropdown-container ${pathname === '/' ? 'menu-home' : ShowHeaderMenu(pathname) ? 'menu-inner' : ''}`}>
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
                      // onMouseEnter={() => setCategoryId(category.id)}
                      onMouseEnter={(e) => handleMouseEnter(category, e)}
                      ref={categoryRef}
                    >
                      <span>{category.name}</span>
                    </li>
                  )
                )
              )}
            </ul>
          </div>

          {categoryId && subCategoryPosition && (
            <div
              className="subcategory-dropdown show"
              style={{
                // top: `${subCategoryPosition.top}px`,
                top:'50px',
                position: 'absolute',
              }}
            >
              <ul className="list-unstyled m-0">
                {subcategoriesLoading ? (
                  <li className="dropdown-item text-wrap">Loading...</li>
                ) : (
                  subCategoriesData?.productSubCategoriesByProductCategoryId?.items?.map(
                    (subcategory: any) => (
                      <li key={subcategory.id}>
                        <a
                        onClick={()=>{
                        //   trackMixpanelEvent(BUYER_PRODUCT_SUB_CATEGORY_VIEW,{
                        //     sub_category_id:subcategory.id
                        // })
                        window.location.href=`/sub-category/${subcategory.id}`
                        }
                            
                        }
                          href="#"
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
