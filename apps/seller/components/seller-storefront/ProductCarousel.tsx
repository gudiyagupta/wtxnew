import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { useCarousel } from 'apps/seller/hooks/useCarousel';
import { Button } from './ui/button';

export interface Product {
  id: string;
  image: string;
  name: string;
  description?: string;
  unitPrice: number;
  averageRating: number;
}
interface ProductCarouselProps {
  products: Product[];
}

export function ProductCarousel({ products }: ProductCarouselProps) {
  const { currentSlide, totalSlides, goToSlide, goToNext, goToPrevious } = useCarousel({
    totalItems: products?.length || 0,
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
        {products?.length > 3 && (<div className="flex items-center gap-2">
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
        </div>)}
      </div>
      <div className="relative overflow-hidden min-h-[100px]">
        <div
          className="flex transition-transform duration-500 ease-in-out"
          style={{
            transform: `translateX(-${currentSlide * 100}%)`,
          }}
        >
          {products?.map((product) => (
            <div key={product?.id} className="flex-none w-full sm:w-1/2 lg:w-1/3 px-3">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl overflow-hidden group hover:shadow-lg transition-shadow flex flex-col " style={{ height: '350px' }}>
                <img
                  src={product?.image}
                  alt={product?.name}
                  className="w-full h-48 group-hover:scale-105 transition-transform duration-300"
                  style={{objectFit:'contain'}}
                  data-testid={`img-product-${product?.id}`}
                />

                <div className="p-4 flex flex-col flex-grow">
                  <h3
                    className="font-semibold text-gray-900 dark:text-white"
                    data-testid={`text-product-name-${product?.id}`}
                  >
                    {product?.name}
                  </h3>

                  <p
                    className="text-sm text-gray-600 dark:text-gray-300 mt-1 flex-grow overflow-hidden"
                    data-testid={`text-product-description-${product?.id}`}
                    style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}
                  >
                    {product.description && product?.description?.length > 50
                      ? product?.description.substring(0, 20) + '...'
                      : product?.description}
                  </p>

                  <div className="flex items-center justify-between mt-3">
                    <span
                      className="text-lg font-bold text-primary"
                      data-testid={`text-product-price-${product.id}`}
                    >
                      ${product?.unitPrice}
                    </span>
                    <div className="flex items-center gap-1" aria-label={`Rating: ${product.averageRating} out of 5`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3 w-3 ${i < Math.floor(product?.averageRating)
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300 dark:text-gray-600'
                            }`}
                        />
                      ))}
                      <span className="text-sm text-gray-600 dark:text-gray-300" data-testid={`text-product-rating-${product.id}`}>
                        {product?.averageRating}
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
            className={`w-3 h-3 rounded-full transition-colors ${index === currentSlide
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
