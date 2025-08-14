import { Seller } from 'apps/seller/utils/schema';
import { Star, Clock, Package, ShoppingCart } from 'lucide-react';

interface SellerHeaderProps {
  seller: Seller;
}

export function SellerHeader({ seller }: SellerHeaderProps) {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          {/* Seller Basic Info */}
          <div className="flex items-center gap-6">
            <img
              src={seller.avatar}
              alt={seller.businessName}
              className="w-24 h-24 lg:w-32 lg:h-32 rounded-2xl object-cover shadow-lg border-4 border-white dark:border-gray-700"
              data-testid="img-seller-avatar"
            />
            
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white" data-testid="text-seller-name">
                {seller.businessName}
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300 mt-1" data-testid="text-seller-category">
                {seller.category}
              </p>
              {/* <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-1">
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300" data-testid="text-seller-rating">
                    {seller.rating} ({seller.reviewCount.toLocaleString()} reviews)
                  </span>
                </div>
                <span className="text-sm text-accent font-medium" data-testid="text-seller-member-since">
                  {seller.memberSince}
                </span>
              </div> */}
            </div>
          </div>

          {/* Quick Stats */}
          {/* <div className="grid grid-cols-3 gap-6 lg:gap-8">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white flex items-center justify-center gap-1" data-testid="text-stat-products">
                <Package className="w-5 h-5 text-primary" />
                {seller.stats.products}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Products</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white flex items-center justify-center gap-1" data-testid="text-stat-orders">
                <ShoppingCart className="w-5 h-5 text-primary" />
                {seller.stats.orders}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Orders</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white flex items-center justify-center gap-1" data-testid="text-stat-response">
                <Clock className="w-5 h-5 text-primary" />
                {seller.stats.responseTime}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Response</div>
            </div>
          </div> */}
        </div>
      </div>
    </header>
  );
}
