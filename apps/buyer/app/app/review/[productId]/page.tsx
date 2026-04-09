'use client';

import { useQuery } from '@apollo/client';
import { ReviewFeedCard, Spinner, type ReviewSideRow } from '@wtx/shared/ui';
import React, { useEffect, useState } from 'react';

import Star from '../../../../components/star/star';
import { GET_REVIEW_BY_PRODUCT_ID } from '../../../../graphql/queries/review';
import { formatDate } from 'apps/buyer/utils/functions';
import styles from './page.module.css';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface PageProps {
  params: {
    productId: string;
  };
}

interface ProductReviewMediaItem {
  id?: string;
  name?: string | null;
  type?: string | null;
  url?: string | null;
}

interface ProductReviewItem {
  id?: string;
  title?: string | null;
  comment?: string | null;
  createdAt?: string | null;
  isVerified?: boolean | null;
  media?: ProductReviewMediaItem[] | null;
  rating?: number | null;
  productName?: string | null;
  buyerName?: string | null;
  orderId?: string | null;
}

const isImageMedia = (media?: ProductReviewMediaItem | null) => {
  const mediaUrl = media?.url?.toLowerCase();
  const mediaType = media?.type?.toLowerCase();
  const mediaName = media?.name?.toLowerCase();

  if (!mediaUrl) {
    return false;
  }

  return Boolean(
    mediaType === 'image' ||
    mediaType?.startsWith('image/') ||
    mediaName === 'image' ||
    mediaName?.startsWith('image/') ||
    /\.(png|jpe?g|gif|webp|bmp|svg)(?:\?|$)/.test(mediaUrl)
  );
};

const ReviewDetailsPage = ({ params }: PageProps) => {
  const router = useRouter();
  const productId = params?.productId;
  const [loading, setLoading] = useState<boolean>(false);
  const [productReviewList, setProductReviewList] = useState<ProductReviewItem[]>([]);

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
          <div className={styles.list}>
            {productReviewList.map((item, index: number) => {
              const imageMedia = (item?.media ?? [])
                .filter((mediaItem) => isImageMedia(mediaItem))
                .slice(0, 2)
                .map((mediaItem, mediaIndex: number) => ({
                  id: mediaItem?.id ?? `${index}-media-${mediaIndex}`,
                  src: mediaItem?.url,
                  alt: item?.productName || 'review image',
                }));
              const rightRowsSource: Array<ReviewSideRow | null> = [
                item?.title ? { label: 'Review title', value: item.title } : null,
                { label: 'Order ID', value: item?.orderId || '-' },
                {
                  label: 'Posted on',
                  value: item?.createdAt ? formatDate(item?.createdAt) : '-',
                },
                { label: 'Verified review', value: item?.isVerified ? 'Yes' : 'No' },
              ];
              const rightRows = rightRowsSource.filter(
                (row): row is ReviewSideRow => Boolean(row)
              );

              return (
                <ReviewFeedCard
                  key={`${item?.id || index}-${item?.orderId}`}
                  item={{
                    id: `${item?.id || index}-${item?.orderId}`,
                    companyName: item?.buyerName || 'N/A',
                    secondaryText: item?.createdAt
                      ? `Posted on ${formatDate(item?.createdAt)}`
                      : null,
                    title: [item?.productName, item?.orderId ? `PO ID: ${item.orderId}` : null]
                      .filter(Boolean)
                      .join(' | '),
                    description: item?.comment || null,
                    overallRating: item?.rating || 0,
                    media: imageMedia,
                    rightRows,
                    hideEmptyMedia: true,
                    enableMediaPreview: true,
                    hideMenu: true,
                  }}
                  renderStars={(rating) => (
                    <Star rating={rating} maxRating={5} allowHalf />
                  )}
                />
              );
            })}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <p className="mb-0 text-muted">No Result Found</p>
          </div>
        )}
      </div>
    </Spinner>
  );
};

export default ReviewDetailsPage;
