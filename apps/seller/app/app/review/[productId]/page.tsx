'use client';

import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import React, { useEffect, useState } from 'react';

import Star from '../../../../components/star/star';
import { GET_REVIEW_BY_PRODUCT_ID } from '../../../../graphql/queries/review';
import { formatDate } from 'apps/seller/utils/functions';
import styles from './page.module.css';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface PageProps {
  params: {
    productId: string;
  };
}

const ReviewDetailsPage = ({ params }: PageProps) => {
  const router = useRouter();
  const productId = params?.productId;
  const [loading, setLoading] = useState<boolean>(false);
  const [productReviewList, setProductReviewList] = useState<any[]>([]);

  const { data } = useQuery(GET_REVIEW_BY_PRODUCT_ID, {
    variables: { productId },
    skip: !productId,
  });

  useEffect(() => {
    if (data) {
      setLoading(true);
      setProductReviewList(
        data?.getSellerRatingsAndReviewsForProduct?.data || []
      );
      setLoading(false);
    }
  }, [data]);

  return (
    <Spinner show={loading}>
      <div className={styles.page}>
        <div className={styles.headerRow}>
          <button
                      type="button"
                      className="btn btn-link p-0 text-decoration-none d-flex align-items-center text-dark fs-5"
                      aria-label="Go back"
                      onClick={() => router.back()}
                    >
                      <ArrowLeft size={20} strokeWidth={2.5} className="text-dark" />
                    </button>
          <h4 className={styles.pageTitle}>Product Review</h4>
          
        </div>

        {productReviewList?.length ? (
          productReviewList.map((item: any, index: number) => (
            <div
              key={`${item?.id || index}-${item?.orderId}`}
              className={styles.card}
            >
              <div className={styles.cardHeader}>
                <div className={styles.orderRow}>
                  <p className={styles.orderLabel}>
                    Order ID : <span className={styles.orderId}>{item?.orderId}</span>
                  </p>
                </div>
                <div className={styles.headerDivider} aria-hidden />
                <div className={styles.metaGrid}>
                  <span className={styles.metaText}>By</span>
                  <span className={styles.metaValue}>{item?.buyerName || '-'}</span>

                  <span className={styles.metaText}>Posted on</span>
                  <span className={styles.metaValue}>{formatDate(item?.createdAt)}</span>

                  <span className={styles.metaText}>Rating</span>
                  <div className={`${styles.metaValue} ${styles.ratingRow}`}>
                    <Star rating={item?.rating} maxRating={5} />
                  </div>
                </div>
              </div>

              <div className={styles.section}>
                <h6 className={styles.sectionTitle}>Review</h6>
                <div className={styles.reviewBody}>
                  {item?.media?.find((m: any) => m?.type === 'image') && (
                    <img
                      src={
                        item?.media?.find((m: any) => m?.type === 'image')
                          ?.url
                      }
                      alt={item?.productName || 'review image'}
                      className={styles.reviewImage}
                    />
                  )}
                  <div className={styles.reviewText}>
                    <p className={styles.productName}>{item?.productName}</p>
                    <p className={styles.comment}>{item?.comment}</p>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="d-flex align-items-center justify-content-center py-5">
            <p className="mb-0 text-muted">No Result Found</p>
          </div>
        )}
      </div>
    </Spinner>
  );
};

export default ReviewDetailsPage;
