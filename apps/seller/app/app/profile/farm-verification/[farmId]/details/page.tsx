'use client';

import React, { useState, useEffect } from 'react';
import { formatUnit } from '@wtx/helper';
import { useQuery } from '@apollo/client';
import { useRouter, useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Spinner, PageHeader } from '@wtx/shared/ui';
import { GoogleMap, Marker } from '@react-google-maps/api';
import Cookies from 'js-cookie';
import styles from './page.module.css';
import { GET_SELLER_FARM_DETAIL } from 'apps/seller/graphql/queries/profile';
import { GET_PRODUCTS_BY_FARM_ID } from 'apps/seller/graphql';
import { formatDate, formattedAddress } from 'apps/seller/utils';
import { FarmDetailsSkeleton } from './FarmDetailsSkeleton';

const mapContainerStyle = {
  width: '100%',
  height: '400px',
};

const FarmDetailsPage: React.FC = () => {
  const router = useRouter();
  const params = useParams();
  const farmId = params?.farmId as string;
  const [sellerId, setSellerId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // Get sellerId on client side only
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userId = Cookies.get('userId') || null;
      setSellerId(userId);
    }
  }, []);

  // The seller layout already injects the Google Maps script for every non
  // storefront page, so loading it again here made the API load twice (with a
  // different key) and Google replaced the map with its own "Oops! Something
  // went wrong" panel. Wait for the shared instance instead — same approach as
  // LocationSelectModal.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ((window as any).google?.maps) {
      setIsLoaded(true);
      return;
    }
    let timeout = 0;
    const interval = window.setInterval(() => {
      if ((window as any).google?.maps) {
        setIsLoaded(true);
        window.clearInterval(interval);
        window.clearTimeout(timeout);
      }
    }, 100);
    // Stop polling and fall back to the error message if the script never lands.
    timeout = window.setTimeout(() => {
      window.clearInterval(interval);
      if (!(window as any).google?.maps) setLoadError(true);
    }, 10000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, []);

  // Fetch farm details
  const {
    loading: farmLoading,
    data: farmData,
    error: farmError,
  } = useQuery(GET_SELLER_FARM_DETAIL, {
    variables: {
    //   sellerId,
      farmId,
    },
    skip: !sellerId || !farmId,
    fetchPolicy: 'network-only',
  });

  // Fetch products
  const {
    loading: productsLoading,
    data: productsData,
    error: productsError,
  } = useQuery(GET_PRODUCTS_BY_FARM_ID, {
    variables: {
      farmId,
      page: 1,
      limit: 100,
    },
    skip: !farmId,
    fetchPolicy: 'network-only',
    // The API can return field-level GraphQL errors (e.g. a bad enum value on
    // one product) alongside valid rows. Keep the partial data instead of
    // letting Apollo discard the whole response.
    errorPolicy: 'all',
  });

  // getFarmDetails returns a list, so pick the entry for this farm.
  const farmList = farmData?.getFarmDetails?.data;
  const farm = Array.isArray(farmList)
    ? farmList.find((item: any) => item?.id === farmId) || farmList[0] || null
    : farmList || null;
  // A partial response can null out a whole row, so drop the empty ones.
  const products = (productsData?.getProductsByFarmId?.data || []).filter(Boolean);
  const hasProducts = products.length > 0;

  useEffect(() => {
    if (farmError) {
      toast.error('Failed to load farm details');
      router.push('/app/profile');
    }
  }, [farmError, router]);

  useEffect(() => {
    if (productsError) {
      console.error('Failed to load products:', productsError);
    }
  }, [productsError]);

  // Get verification status
  const getVerificationStatus = (): string => {
    if (!farm) return 'Not Applied';
    const status = farm.wtxFarmStatus || farm.verificationStatus;
    if (!status) return 'Not Applied';
    return status;
  };

  // Map center coordinates
  const mapCenter = farm?.location?.latitude && farm?.location?.longitude
    ? {
        lat: parseFloat(farm.location.latitude),
        lng: parseFloat(farm.location.longitude),
      }
    : {
        lat: 40.7128, // Default to New York
        lng: -74.0060,
      };

  // Show the skeleton until the farm API responds (the query is skipped until
  // the sellerId cookie is read), so the page never flashes an empty / "not
  // found" state and a loader before the real data arrives.
  if (farmLoading || !farmData) {
    return <FarmDetailsSkeleton onBack={() => router.back()} />;
  }

  if (!farm) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.errorContainer}>
          <p>Farm not found</p>
          <button
            type="button"
            onClick={() => router.push('/app/profile')}
            className="btn btn-dark btn-sm me-2 d-flex align-items-center"
          >
            Back to Profile
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageContainer}>
      <PageHeader
        title="Farm Details"
        onBack={() => router.back()}
      />

      <div className={styles.content}>
        {/* Farm Information Card */}
        <div className={styles.farmInfoCard}>
          <h2 className={styles.farmName}>{farm.farmName}</h2>
          <p className={styles.farmAddress}>
            {formattedAddress(farm.location)}
          </p>

          <div className={styles.statusGrid}>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Verification Status:</span>
              <span className={styles.statusValue}>{getVerificationStatus()}</span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Created Date:</span>
              <span className={styles.statusValue}>
                {formatDate(farm.createdAt)}
              </span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Verification Expiry:</span>
              <span className={styles.statusValue}>
                {farm.verificationExpiryDate
                  ? formatDate(farm.verificationExpiryDate)
                  : 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Farm Location Card */}
        <div className={styles.locationCard}>
          <h3 className={styles.sectionTitle}>Farm Location</h3>
          {isLoaded && !loadError && farm?.location?.latitude && farm?.location?.longitude ? (
            <GoogleMap
              mapContainerStyle={mapContainerStyle}
              zoom={12}
              center={mapCenter}
            >
              <Marker position={mapCenter} />
            </GoogleMap>
          ) : (
            <div className={styles.mapPlaceholder}>
              {loadError ? (
                <p>Error loading map. Please check your Google Maps API key.</p>
              ) : (
                <p>Loading map...</p>
              )}
            </div>
          )}
        </div>

        {/* Products Section */}
        {productsLoading ? (
          <div className={styles.loadingContainer}>
            <Spinner show={true} />
          </div>
        ) : hasProducts ? (
          <div className={styles.productsSection}>
            <h3 className={styles.sectionTitle}>Products</h3>
            <div className={styles.productsGrid}>
              {products.map((product: any) => {
                const productImage =
                  product.images?.[0]?.url ||
                  product.image ||
                  null;
                const productName = product.productName || 'Unnamed Product';
                const unitPrice = product.unitPrice || 0;
                const unitType = formatUnit(product.unitType) || '';
                const rating = product.rating || null;

                return (
                  <div
                    key={product.id}
                    className={styles.productCard}
                    onClick={() => {
                      router.push(`/app/product/${product.id}`);
                    }}
                  >
                    <div className={styles.productImageContainer}>
                      {productImage ? (
                        <img
                          src={productImage}
                          alt={productName}
                          className={styles.productImage}
                        />
                      ) : (
                        <div className={styles.productImagePlaceholder}>
                          {productName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      {rating && (
                        <div className={styles.productRating}>
                          <span>★</span> {rating.toFixed(1)}
                        </div>
                      )}
                    </div>
                    <div className={styles.productInfo}>
                      <h4 className={styles.productName}>{productName}</h4>
                      {product.description && (
                        <p className={styles.productDescription}>
                          {product.description.length > 100
                            ? `${product.description.substring(0, 100)}...`
                            : product.description}
                        </p>
                      )}
                      <div className={styles.productPrice}>
                        <span className={styles.priceValue}>
                          ${unitPrice.toFixed(2)}
                        </span>
                        {unitType && (
                          <span className={styles.priceUnit}>/ {unitType}</span>
                        )}
                      </div>
                      {product.stock !== undefined && product.stock !== null && (
                        <p className={styles.productStock}>
                          Stock: {product.stock} {unitType}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className={styles.noProductsMessage}>
            <p>No products found for this farm.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FarmDetailsPage;

