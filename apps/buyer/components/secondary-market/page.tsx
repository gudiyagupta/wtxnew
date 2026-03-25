'use client';

import { useQuery } from '@apollo/client';
import Loader from '../../components/Loader';
import { SECONDARY_PRODUCT_LIST } from '../../graphql/queries/index';
import { SecondaryMarketCard } from '../cards/secondaryMarket-card';
import { socket } from 'apps/buyer/utils/socket';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import { initializeSocketListeners } from 'apps/buyer/utils/SocketData';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_LIST_YOUR_SECONDARY_ORDER } from 'apps/buyer/constants/mix_panel_constant';
import AuthModal from '../integrityTracker/authModal';
import { FiArrowUpRight } from "react-icons/fi";
import { LIST_ORDER_LEFT, LIST_ORDER_RIGHT } from '../../assets';

export default function SecondaryMarket(props: any) {
  const pathName = usePathname();
  const { data: listSecondaryProduct, loading } = useQuery(
    SECONDARY_PRODUCT_LIST
  );
  const [SecondaryList, setSecondaryList] = useState<any[]>([]);
  const [openAuthModal, setOpenAuthModal] = useState(false);
  // Calling the Socket Connection Hook Here
  useSocketHook(pathName);
  useEffect(() => {
    if (listSecondaryProduct?.secondaryProductList?.data) {
      setSecondaryList(listSecondaryProduct?.secondaryProductList?.data);
    }
  }, [listSecondaryProduct]);
  // Using Socket Function and Update APi Data based on different Event
  useEffect(() => {
    // Initialize socket listeners
    const cleanup = initializeSocketListeners(socket, 'List', setSecondaryList);

    // Cleanup listeners on unmount or socket change
    return cleanup;
  }, [socket]);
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
        SecondaryList?.length > 0 ? (
          <>
            <div className="d-flex mx-3 justify-content-between">
              <h2 className="p-0 mb-5">Secondary Marketplace</h2>
              <a className="text-primary mb-4" href="/secondary-market">
              <u className="fw-bold py-1 py-md-3 text-decoration-none">
                  View All <FiArrowUpRight size={20} />
                </u>
                {/* <img
                  src="/data/next.png"
                  alt="Grocery Ecommerce Template"
                  className="arrowRight1"
                /> */}
              </a>
            </div>
            <div className={`container-fluid ${!props?.limit && 'my-5'}`}>
              {!props?.limit && <h3 className="mb-4">Secondary Marketplace</h3>}
              <div className="d-flex gap-5 flex-wrap justify-content-center justify-content-md-start">
                {SecondaryList?.slice(
                  0,
                  !props?.limit ? SecondaryList?.length : props?.limit
                )?.map((item: any, index: any) => {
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
