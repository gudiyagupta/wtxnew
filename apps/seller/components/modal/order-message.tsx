'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useApolloClient } from '@apollo/client';
import CloseIcon from '../../assets/Close.png';
import NoDataFound from '../no-data-found';
import { MENTION_PO } from '../../graphql/queries/index';

const PAGE_SIZE = 10;

const OrderMessageModal = (props: any) => {
  const chatId = props?.chatId;
  const client = useApolloClient();

  const [tempList, setTempList] = useState(props?.mentionedPoList || []);
  const [poList, setPoList] = useState<any[]>([]);

  const [skip, setSkip] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [mounted, setMounted] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);
  // A ref, not the loading state: the scroll handler reads it synchronously and
  // would otherwise fire the same page two or three times before React re-renders.
  const inFlightRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const loadPage = useCallback(
    async (nextSkip: number) => {
      if (!chatId || inFlightRef.current) return;
      inFlightRef.current = true;
      if (nextSkip === 0) setLoading(true);
      else setLoadingMore(true);
      try {
        const { data } = await client.query({
          query: MENTION_PO,
          variables: { chatId, skip: nextSkip, limit: PAGE_SIZE },
          fetchPolicy: 'network-only',
        });
        const items = data?.mentionPO?.items || [];
        const pagination = data?.mentionPO?.pagination;
        setPoList((prev: any[]) => {
          const base = nextSkip === 0 ? [] : prev;
          const seen = new Set(base.map((item: any) => item?.id));
          return [...base, ...items.filter((item: any) => !seen.has(item?.id))];
        });
        setSkip(nextSkip + items.length);
        setTotalCount(pagination?.totalCount ?? 0);
        setHasMore(pagination?.hasMore ?? items.length === PAGE_SIZE);
        setError('');
      } catch (err: any) {
        setError(err?.message || 'Something went wrong');
      } finally {
        inFlightRef.current = false;
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [chatId, client]
  );

  useEffect(() => {
    setPoList([]);
    setSkip(0);
    setHasMore(false);
    setTotalCount(0);
    loadPage(0);
  }, [loadPage]);

  const handleScroll = () => {
    const el = listRef.current;
    if (!el || !hasMore || inFlightRef.current) return;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 48) loadPage(skip);
  };

  if (!mounted) return null;

  const modalContent = (
    <div
      className="modal show d-block"
      style={{ background: '#00000080', zIndex: 99999 }}
      id="exampleModalCenter"
      role="dialog"
      aria-labelledby="exampleModalCenterTitle"
      aria-hidden="true"
    >
      <div
        className="modal-dialog modal-dialog-centered"
        role="document"
        style={{ maxHeight: 'calc(100vh - 2rem)' }}
      >
        {/* Column layout with a capped height: header and footer stay put, only
            the list between them scrolls, so the modal never runs off screen. */}
        <div
          className="modal-content position-relative"
          style={{
            maxHeight: 'calc(100vh - 2rem)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <div
            className="position-absolute"
            style={{ right: '8px', top: '10px', zIndex: 1 }}
          >
            <img
              src={CloseIcon.src}
              alt="close"
              className="cursor-pointer"
              onClick={props.onClose}
            />
          </div>
          <div className="modal-header pb-0 flex-shrink-0">
            <h4 className="modal-title" id="exampleModalLongTitle">
              Orders
            </h4>
          </div>

          {loading ? (
            <div className="d-flex justify-content-center align-items-center py-5">
              <div className="spinner-border text-primary" role="status" />
            </div>
          ) : poList?.length > 0 ? (
            <>
              <div
                ref={listRef}
                onScroll={handleScroll}
                className="modal-body flex-column d-flex px-5 py-3"
                style={{ flex: '1 1 auto', overflowY: 'auto', minHeight: 0 }}
              >
                {poList?.map((item: any, index: number) => (
                  <div
                    key={item?.id || index}
                    className="d-flex align-items-center mb-3 "
                  >
                    {/* product image */}
                    <div>
                      <img
                        className="product-img object-fit-cover me-2"
                        src={
                          item.productImage ||
                          'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
                        }
                        alt="product"
                      />
                    </div>

                    <div className="d-flex justify-content-between align-items-center w-100 me-2">
                      {/* product details */}
                      <div className="d-flex flex-column prod-detail1 position-relative h-100">
                        <p className="mb-2">
                          <span className="visible">
                            {item.title ? item.title : 'PO ID: '}
                          </span>
                          <span
                            className={`tit-2 ${
                              item.id ? 'visible' : 'invisible'
                            }`}
                          >
                            {' '}
                            {item.id ? `${item.id}` : 'N/A'}
                          </span>
                        </p>
                        <p className="tit-3 mb-0">
                          {item.productName ? item.productName : 'N/A'}
                        </p>
                        <p className="rfq-title-4 mb-1">
                          {item.subtitle2
                            ? item.subtitle2
                            : 'Quantity Ordered:'}
                          {item.quantity
                            ? item.quantity + ' ' + item?.unit
                            : 'N/A'}
                        </p>
                      </div>

                      {/* checkobox */}
                      <div className="justify-content-end align-items-center">
                        <input
                          className="form-check-input custom-check rounded-1"
                          type="checkbox"
                          value=""
                          checked={
                            tempList.filter(
                              (item1: any) => item1.id === item.id
                            )?.length > 0
                          }
                          onChange={() => {
                            if (
                              tempList.filter(
                                (item1: any) => item1.id === item.id
                              ).length > 0
                            )
                              setTempList(
                                tempList.filter(
                                  (item1: any) => item1.id !== item.id
                                )
                              );
                            else
                              setTempList([
                                ...tempList,
                                {
                                  id: item.id,
                                  type: item?.poType,
                                  rfqId: item?.rfqId,
                                },
                              ]);
                          }}
                          id={`flexCheckChecked-${index}`}
                        />
                      </div>
                    </div>
                  </div>
                ))}

                {loadingMore && (
                  <div className="d-flex justify-content-center py-3">
                    <div
                      className="spinner-border spinner-border-sm text-primary"
                      role="status"
                    />
                  </div>
                )}
              </div>

              <div className="flex-shrink-0 d-flex flex-column align-items-center px-5 pb-4">
                {hasMore && !loadingMore && (
                  <button
                    type="button"
                    className="btn btn-link p-0"
                    onClick={() => loadPage(skip)}
                  >
                    Load more
                  </button>
                )}

                {totalCount > 0 && (
                  <p className="tit-3 text-center mt-2 mb-0">
                    Showing {poList.length} of {totalCount}
                  </p>
                )}

                <button
                  onClick={() => {
                    props?.setMentionedPoList(tempList);
                    props.onClose();
                  }}
                  className="btn-internal-submit-button mt-3"
                  data-dismiss="modal"
                >
                  Select
                </button>
              </div>
            </>
          ) : (
            <div className="d-flex justify-content-center align-items-center py-4">
              {error ? <p className="mb-0">{error}</p> : <NoDataFound />}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // Portalled to <body> so the chat panel's stacking/overflow context can never
  // clip the modal or paint over it.
  return createPortal(modalContent, document.body);
};

export default OrderMessageModal;
