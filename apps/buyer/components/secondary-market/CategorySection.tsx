'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@apollo/client';
import { ChevronDown, Plus, Minus } from 'lucide-react';
import { LIST_PRODUCT_CATEGORIES } from '../../graphql/queries';
import styles from './CategorySection.module.css';

interface Subcategory {
  name: string;
  id: string;
}

interface Category {
  name: string;
  id: string;
  subcategories: Subcategory[];
}

interface CategorySectionProps {
  onCategoryClick?: (categoryName: string, categoryId: string, subcategoryName?: string, subcategoryId?: string) => void;
  selectedCategoryId?: string;
  selectedSubcategoryId?: string;
}

export const CategorySection: React.FC<CategorySectionProps> = ({
  onCategoryClick,
  selectedCategoryId,
  selectedSubcategoryId,
}) => {
  const [isCategoriesExpanded, setIsCategoriesExpanded] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  // Fetch categories from API
  const { data: productCategoriesData, loading: categoriesLoading } = useQuery(
    LIST_PRODUCT_CATEGORIES,
    {
      variables: {
        input: {
          filter: {
            active: true,
          },
        },
      },
    }
  );

  // Map API response to Category interface
  const categories: Category[] = useMemo(() => {
    if (!productCategoriesData?.listProductCategories?.items) return [];
    
    return productCategoriesData.listProductCategories.items
      .filter((item: any) => item.active)
      .map((item: any) => ({
        id: item.id || '',
        name: item.name || '',
        subcategories: (item.productSubCategories || [])
          .filter((sub: any) => sub.active !== false)
          .map((sub: any) => ({
            id: sub.id || '',
            name: sub.name || '',
          })),
      }))
      .filter((cat: Category) => cat.name && cat.id); // Filter out categories without names or IDs
  }, [productCategoriesData]);

  // Set first category as expanded by default when categories are loaded
  useEffect(() => {
    if (categories.length > 0 && expandedCategories.size === 0) {
      setExpandedCategories(new Set([categories[0].name]));
    }
  }, [categories, expandedCategories.size]);

  const toggleCategory = (categoryName: string) => {
    setExpandedCategories((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(categoryName)) {
        newSet.delete(categoryName);
      } else {
        newSet.add(categoryName);
      }
      return newSet;
    });
  };

  return (
    <div className={styles.categorySection}>
      <section className={styles.section}>
        <div
          className={styles.sectionHeader}
          onClick={() => setIsCategoriesExpanded(!isCategoriesExpanded)}
        >
          <h3 className={styles.sectionTitle}>Category</h3>
          {isCategoriesExpanded ? (
            <Minus size={16} className={styles.expandIcon} />
          ) : (
            <Plus size={16} className={styles.expandIcon} />
          )}
        </div>
        {isCategoriesExpanded && (
          <div className={styles.categoriesList}>
            {categoriesLoading ? (
              <div className={styles.loadingText}>Loading categories...</div>
            ) : categories.length > 0 ? (
              categories.map((category) => {
                const isExpanded = expandedCategories.has(category.name);
                const hasSubcategories = category.subcategories.length > 0;
                const isSelected = selectedCategoryId === category.id;
                return (
                  <div key={category.name} className={styles.categoryItem}>
                    <div
                      className={`${styles.categoryHeader} ${isSelected ? styles.categoryHeaderSelected : ''}`}
                      onClick={() => hasSubcategories && toggleCategory(category.name)}
                    >
                      {hasSubcategories ? (
                        isExpanded ? (
                          <ChevronDown size={14} className={styles.categoryChevron} />
                        ) : (
                          <ChevronDown size={14} className={styles.categoryChevron} style={{ transform: 'rotate(-90deg)' }} />
                        )
                      ) : (
                        <span className={styles.categoryChevron} style={{ width: '14px' }} />
                      )}
                      <span
                        className={`${styles.categoryName} ${isSelected ? styles.categoryNameSelected : ''}`}
                        onClick={(e) => {
                          if (!hasSubcategories) {
                            e.stopPropagation();
                            onCategoryClick?.(category.name, category.id);
                          }
                        }}
                      >
                        {category.name}
                      </span>
                    </div>
                    {hasSubcategories && isExpanded && (
                      <div className={styles.subcategoriesList}>
                        {category.subcategories.map((subcategory) => {
                          const isSubSelected = selectedSubcategoryId === subcategory.id;
                          return (
                            <div
                              key={subcategory.id}
                              className={`${styles.subcategoryItem} ${isSubSelected ? styles.subcategoryItemSelected : ''}`}
                              onClick={() => onCategoryClick?.(category.name, category.id, subcategory.name, subcategory.id)}
                            >
                              {subcategory.name}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className={styles.loadingText}>No categories available</div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

