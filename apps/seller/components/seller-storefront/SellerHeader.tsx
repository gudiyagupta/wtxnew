interface SellerHeaderProps {
  seller: {
    avatar: string;
    businessName: string;
    address: string;
  };
}

export function SellerHeader({ seller }: SellerHeaderProps) {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          {/* Seller Basic Info */}
          <div className="flex items-center gap-6">
            <img
              src={seller?.avatar}
              alt={seller?.businessName}
              className="w-24 h-24 lg:w-32 lg:h-32 rounded-2xl object-cover shadow-lg border-4 border-white dark:border-gray-700"
              data-testid="img-seller-avatar"
            />
            <div>
              <h1
                className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white"
                data-testid="text-seller-name"
              >
                {seller?.businessName}
              </h1>
              <p
                className="text-lg text-gray-600 dark:text-gray-300 mt-1"
                data-testid="text-seller-category"
              >
                {seller?.address}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
