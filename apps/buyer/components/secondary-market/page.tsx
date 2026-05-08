'use client';

import { useQuery } from '@apollo/client';
import { SECONDARY_PRODUCT_LIST } from '../../graphql/queries/index';
import { SecondaryMarketCard } from '../cards/secondaryMarket-card';
import { useEffect, useState } from 'react';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_LIST_YOUR_SECONDARY_ORDER } from 'apps/buyer/constants/mix_panel_constant';
import AuthModal from '../integrityTracker/authModal';
import { FiArrowUpRight } from "react-icons/fi";
import { LIST_ORDER_LEFT, LIST_ORDER_RIGHT } from '../../assets';
import styles from '../home-sections-mobile.module.css';
import sectionStyles from './secondary-market-home.module.css';
import { SecondaryMarketItem } from './types';

interface SecondaryMarketProps {
  limit?: number;
  buyertoken?: string;
}

export default function SecondaryMarket(props: SecondaryMarketProps) {
  const { data: resaleSecondaryProducts, loading: resaleLoading } = useQuery(
    SECONDARY_PRODUCT_LIST,
    {
      variables: {
        filter: {
          productType: 'Agricultural',
        },
      },
      fetchPolicy: 'network-only',
    }
    );
  const { data: livestockSecondaryProducts, loading: livestockLoading } =
    useQuery(SECONDARY_PRODUCT_LIST, {
      variables: {
        filter: {
          productType: 'Livestock',
        },
      },
      fetchPolicy: 'network-only',
    });

  const [orderResaleItems, setOrderResaleItems] = useState<SecondaryMarketItem[]>([]);
  const [livestockItems, setLivestockItems] = useState<SecondaryMarketItem[]>([]);
  const [openAuthModal, setOpenAuthModal] = useState(false);

  useEffect(() => {
    const items = resaleSecondaryProducts?.secondaryProductList?.data;
    setOrderResaleItems(Array.isArray(items) ? items : []);
  }, [resaleSecondaryProducts]);

  useEffect(() => {
    const items = livestockSecondaryProducts?.secondaryProductList?.data;
    setLivestockItems(Array.isArray(items) ? items : []);
  }, [livestockSecondaryProducts]);

  const totalSecondaryItems = orderResaleItems.length + livestockItems.length;
  const sectionLimit =
    props?.limit ||
    Math.max(orderResaleItems.length, livestockItems.length, 0);
  const loading = resaleLoading || livestockLoading;

  return (
    <>
      {loading ? (
        <div className="row">
          {Array.from({ length: props?.limit || 4 }).map((_, i) => (
            <div key={i} className="col-lg-3 col-md-6 col-12 mb-4">
              <div className="new-arrivals-card-skeleton">
                <div className="skeleton-image"></div>
                <div className="skeleton-content">
                  <div className="skeleton-line skeleton-title"></div>
                  <div className="skeleton-line skeleton-category"></div>
                  <div className="skeleton-line skeleton-price"></div>
                  <div className="skeleton-line skeleton-min-order"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        totalSecondaryItems > 0 ? (
          <>
            <div className={`container-fluid ${!props?.limit && 'my-5'} ${sectionStyles.section}`}>
              <div className={`mx-3 ${styles.sectionHeader} ${sectionStyles.mainHeader}`}>
                <h2 className={`p-0 m-0 ${styles.sectionTitle}`}>Secondary Marketplace</h2>
              </div>

              {orderResaleItems.length > 0 && (
                <section className={sectionStyles.subsection}>
                  <div className={sectionStyles.subsectionHeader}>
                    <h3 className={sectionStyles.subsectionTitle}>Order Resale</h3>
                    <a className={`text-primary ${styles.viewAllLink}`} href="/secondary-market?market=resale">
                      <span className="fw-bold py-1 py-md-3">View All</span>
                      <FiArrowUpRight size={20} className={styles.viewAllIcon} />
                    </a>
                  </div>
                  <div className={sectionStyles.cardsRow}>
                    {orderResaleItems.slice(0, sectionLimit).map((item) => {
                      const endTime = item?.auctionDetails?.endTime;
                      return (
                        <SecondaryMarketCard
                          key={item.id}
                          item={item}
                          endTime={endTime}
                        />
                      );
                    })}
                  </div>
                </section>
              )}

              {livestockItems.length > 0 && (
                <section className={sectionStyles.subsection}>
                  <div className={sectionStyles.subsectionHeader}>
                    <h3 className={sectionStyles.subsectionTitle}>Livestock In-Transit</h3>
                    <a className={`text-primary ${styles.viewAllLink}`} href="/secondary-market?productType=Livestock">
                      <span className="fw-bold py-1 py-md-3">View All</span>
                      <FiArrowUpRight size={20} className={styles.viewAllIcon} />
                    </a>
                  </div>
                  <div className={sectionStyles.livestockGrid}>
                    {livestockItems.slice(0, sectionLimit).map((item) => (
                      <SecondaryMarketCard
                        key={item.id}
                        item={item}
                        cardVariant="livestock-in-transit"
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>
          </>
        )
          :
          <>
            <h2 className="p-0 mb-5">Secondary Marketplace</h2>
            <div
              className='d-flex flex-column justify-content-center align-items-center position-relative'
              style={{
                height: "250px",
                backgroundImage: `url(${LIST_ORDER_LEFT.src}), url(${LIST_ORDER_RIGHT.src})`,
                backgroundPosition: 'left center, right center',
                backgroundRepeat: 'no-repeat, no-repeat',
                backgroundSize: 'auto 100%, auto 100%'
              }}
            >
              <p className='text-black text-center fs-5 fw-bold'>No Orders Posted on Secondary Marketplace</p>
              <p className='text-center'>You currently don’t have any active orders listed in the Secondary Marketplace.<br /> Please create or manage your order to proceed.</p>
              <button
                onClick={() => {
                  trackMixpanelEvent(BUYER_LIST_YOUR_SECONDARY_ORDER)
                  if (!props?.buyertoken) {
                    setOpenAuthModal(true);
                    return;
                  }
                  window.location.href = '/app/orders?tab=ready'
                }}
                className="btn btn-light"
              >
                List Your Order
              </button>
            </div>
          </>


      )}
      {openAuthModal && <AuthModal onClose={() => setOpenAuthModal(false)} />}
    </>
  );
}
