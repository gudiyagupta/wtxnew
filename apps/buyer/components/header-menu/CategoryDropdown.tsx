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
// 'use client';
// import { useQuery } from '@apollo/client';
// import {
//   LIST_PRODUCT_CATEGORIES,
//   PRODUCT_SUBCATEGORIES_BY_PRODUCT_CATEGORY_ID,
// } from 'apps/buyer/graphql/queries';
// import { useEffect, useState } from 'react';

// interface CategoryDropdownProps {
//   isOpen: boolean;
//   onToggle: () => void;
// }

// export function CategoryDropdown({ isOpen, onToggle }: CategoryDropdownProps) {
//   const [categoryId, setCategoryId] = useState<string | null>(null);
//   const [submenuPosition, setSubmenuPosition] = useState<{
//     top: number;
//     left: number;
//   } | null>(null);
//   const [isSubmenuOpen, setIsSubmenuOpen] = useState(false);

//   // Fetch categories
//   const { data: productCategories, loading: categoriesLoading } = useQuery(
//     LIST_PRODUCT_CATEGORIES,
//     {
//       variables: {
//         input: {
//           // limit: 100,
//         },
//       },
//     }
//   );

//   // Fetch subcategories based on selected category
//   const {
//     data: subCategoriesData,
//     loading: subcategoriesLoading,
//     refetch,
//   } = useQuery(PRODUCT_SUBCATEGORIES_BY_PRODUCT_CATEGORY_ID, {
//     variables: { productCategoryId: categoryId },
//     skip: !categoryId, // Skip query if no category is selected
//   });

//   useEffect(() => {
//     if (categoryId) {
//       refetch();
//     }
//   }, [categoryId, refetch]);

//   // Handle submenu positioning dynamically based on hovered item
//   const handleMouseEnter = (e: React.MouseEvent, categoryId: string) => {
//     setCategoryId(categoryId);
//     setIsSubmenuOpen(true);

//     // Get the hovered item's position
//     const rect = (e.target as HTMLElement).getBoundingClientRect();
//     setSubmenuPosition({
//       top: rect.top + window.scrollY, // Keep position correct with scrolling
//       left: rect.right - 145, // Position submenu to the right
//     });
//   };

//   // Close subcategory on mouse leave
//   const handleMouseLeave = () => {
//     setTimeout(() => {
//       setIsSubmenuOpen(false);
//       setCategoryId(null);
//     }, 200); // Small delay to allow moving to submenu without it disappearing
//   };

//   return (
//     <div style={{ position: 'relative', display: 'inline-block' }}>
//       <button
//         onClick={onToggle}
//         style={{
//           padding: '10px 15px',
//           background: 'black',
//           color: 'white',
//           border: 'none',
//           cursor: 'pointer',
//           fontSize: '16px',
//         }}
//       >
//         Categories
//       </button>

//       {/* Main Dropdown */}
//       {isOpen && (
//         <div
//           style={{
//             position: 'absolute',
//             top: '100%',
//             left: 0,
//             width: '250px',
//             maxHeight: '300px',
//             overflowY: 'auto',
//             backgroundColor: 'white',
//             border: '1px solid #ccc',
//             borderRadius: '5px',
//             boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)',
//             zIndex: 1000,
//           }}
//         >
//           <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
//             {categoriesLoading ? (
//               <li style={{ padding: '10px', textAlign: 'center' }}>
//                 Loading categories...
//               </li>
//             ) : (
//               productCategories?.listProductCategories?.items
//                 ?.slice(0, 20)
//                 ?.map((category: any) => (
//                   <li
//                     key={category.id}
//                     style={{
//                       padding: '10px',
//                       borderBottom: '1px solid #eee',
//                       cursor: 'pointer',
//                       display: 'flex',
//                       justifyContent: 'space-between',
//                     }}
//                     onMouseEnter={(e) => handleMouseEnter(e, category.id)}
//                     onMouseLeave={handleMouseLeave}
//                   >
//                     <span>{category.name}</span>
//                     <span style={{ fontSize: '14px', color: '#777' }}>▶</span>
//                   </li>
//                 ))
//             )}
//           </ul>
//         </div>
//       )}

//       {/* Subcategory Dropdown (Floating right, aligned to hovered item) */}
//       {categoryId && submenuPosition && isSubmenuOpen && (
//         <div
//           style={{
//             position: 'absolute',
//             top: submenuPosition.top, // Align with hovered item
//             left: submenuPosition.left, // To the right of hovered item
//             minWidth: '200px',
//             backgroundColor: 'white',
//             border: '1px solid #ccc',
//             borderRadius: '5px',
//             boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)',
//             zIndex: 1050,
//           }}
//           onMouseEnter={() => setIsSubmenuOpen(true)}
//           onMouseLeave={handleMouseLeave} // Close submenu on mouse leave
//         >
//           <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
//             {subcategoriesLoading ? (
//               <li style={{ padding: '10px', textAlign: 'center' }}>
//                 Loading...
//               </li>
//             ) : (
//               subCategoriesData?.productSubCategoriesByProductCategoryId?.items?.map(
//                 (subcategory: any) => (
//                   <li
//                     key={subcategory.id}
//                     style={{
//                       padding: '10px',
//                       borderBottom: '1px solid #eee',
//                       cursor: 'pointer',
//                     }}
//                   >
//                     <a
//                       href={`/sub-category/${subcategory.id}`}
//                       style={{ textDecoration: 'none', color: 'black' }}
//                     >
//                       {subcategory.name}
//                     </a>
//                   </li>
//                 )
//               )
//             )}
//           </ul>
//         </div>
//       )}
//     </div>
//   );
// }
