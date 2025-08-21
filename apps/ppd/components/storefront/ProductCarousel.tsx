import { ChevronLeft, ChevronRight, Star } from 'lucide-react';

import { useCarousel } from 'apps/ppd/hooks/useCarousel';
import { Product } from 'apps/ppd/utils/schema';
import { Button } from './ui/button';

interface ProductCarouselProps {
  products: Product[];
}

export function ProductCarousel({ products }: ProductCarouselProps) {
  const { currentSlide, totalSlides, goToSlide, goToNext, goToPrevious } = useCarousel({
    totalItems: products.length,
    itemsPerSlide: 3,
    autoPlay: true,
    autoPlayInterval: 5000,
  });

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white" data-testid="text-products-title">
          Featured Products
        </h2>
        <div className="flex items-center gap-2">
          <Button
            onClick={goToPrevious}
            size="icon"
            variant="outline"
            className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600"
            data-testid="button-carousel-prev"
          >
            <ChevronLeft className="h-4 w-4 text-gray-600 dark:text-gray-300" />
          </Button>
          <Button
            onClick={goToNext}
            size="icon"
            variant="outline"
            className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600"
            data-testid="button-carousel-next"
          >
            <ChevronRight className="h-4 w-4 text-gray-600 dark:text-gray-300" />
          </Button>
        </div>
      </div>

      <div className="relative overflow-hidden">
        <div
          className="flex transition-transform duration-500 ease-in-out"
          style={{
            transform: `translateX(-${currentSlide * 100}%)`,
          }}
        >
          {products?.map((product) => (
            <div key={product?.id} className="flex-none w-full sm:w-1/2 lg:w-1/3 px-3">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl overflow-hidden group hover:shadow-lg transition-shadow">
                <img
                  src={product?.image}
                  alt={product?.name}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  data-testid={`img-product-${product?.id}`}
                />
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white" data-testid={`text-product-name-${product?.id}`}>
                    {product?.name}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1" data-testid={`text-product-description-${product?.id}`}>
                    {product?.description}
                  </p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-lg font-bold text-primary" data-testid={`text-product-price-${product?.id}`}>
                      ${product?.price}
                    </span>
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 text-yellow-400 fill-current" />
                      <span className="text-sm text-gray-600 dark:text-gray-300" data-testid={`text-product-rating-${product?.id}`}>
                        {product?.rating}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Carousel Indicators */}
      <div className="flex justify-center mt-6 gap-2">
        {[...Array(totalSlides)].map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-colors ${
              index === currentSlide
                ? 'bg-primary'
                : 'bg-gray-300 dark:bg-gray-600'
            }`}
            data-testid={`button-carousel-dot-${index}`}
          />
        ))}
      </div>
    </div>
  );
}
