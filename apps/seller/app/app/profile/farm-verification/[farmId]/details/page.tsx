'use client';

import React, { useState, useEffect } from 'react';
import { formatUnit } from '@wtx/helper';
import { useQuery } from '@apollo/client';
import { useRouter, useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Spinner, PageHeader } from '@wtx/shared/ui';
import { GoogleMap, Marker, useLoadScript } from '@react-google-maps/api';
import Cookies from 'js-cookie';
import styles from './page.module.css';
import { GET_SELLER_FARM_DETAIL } from 'apps/seller/graphql/queries/profile';
import { GET_PRODUCTS_BY_FARM_ID } from 'apps/seller/graphql';
import { formatDate, formattedAddress } from 'apps/seller/utils';

const mapContainerStyle = {
  width: '100%',
  height: '400px',
};

const libraries: ('places' | 'drawing' | 'geometry' | 'visualization')[] = ['places'];

const FarmDetailsPage: React.FC = () => {
  const router = useRouter();
  const params = useParams();
  const farmId = params?.farmId as string;
  const [sellerId, setSellerId] = useState<string | null>(null);

  // Get sellerId on client side only
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userId = Cookies.get('userId') || null;
      setSellerId(userId);
    }
  }, []);

  // Load Google Maps
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: 'AIzaSyC1U6s_cNHlar4BQQP17PDbwx93m8kRkp4',
    libraries,
  });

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
  });

  const farm = farmData?.getFarmDetails?.data;
  const products = productsData?.getProductsByFarmId?.data || [];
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

  if (farmLoading) {
    return (
      <div className={styles.pageContainer}>
        <Spinner show={true} />
      </div>
    );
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

