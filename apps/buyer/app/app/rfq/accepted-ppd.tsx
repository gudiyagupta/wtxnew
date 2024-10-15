/* eslint-disable @typescript-eslint/no-unused-expressions */
'use client';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

import RFQCard from '../../../components/cards/rfq-card-1';
import {
  BUYER_GET_RFQ_LIST,
  GET_RFQ_PPD_QUOTE_DETAIL,
} from '../../../graphql/queries';
import PaginatedItems from 'apps/buyer/components/pagination/pagination';
import { formatDecimalPrice } from './accepted-action-needed';

const AcceptedPPD = (props: any) => {
  const {
    acceptedPpdfilter,
    viewDetails,
    setViewDetails,
    PpdAccepredsearchParam,
  } = props;
  const [ppoId, setPpoId] = useState('');
  const [QuoteID, setQuoteId] = useState('');
  const [SearchLoading, setsearchloading] = useState<boolean>(true);
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(5); // Set the number of items per page

  const router = useRouter();
  const [ppdAccepredDataList, setppdAccepredDataList] = useState([]);

  const { loading, data: RaisedData } = useQuery(BUYER_GET_RFQ_LIST, {
    variables: {
      input: acceptedPpdfilter,
    },
  });
  const { loading: ppoLoader, data: ppdData } = useQuery(
    GET_RFQ_PPD_QUOTE_DETAIL,
    {
      variables: {
        input: {
          quoteId: QuoteID,
          rfqId: ppoId,
        },
      },
      // skip: !ppoId,
    }
  );
  console.log('ppdData', ppdData);
  console.log('RaisedData', RaisedData);

  useEffect(() => {
    if (ppdData) {
      if (ppdData?.getPPDRFQDetails?.data?.quote?.ppdId) {
        localStorage.setItem(
          'mDetails',
          JSON.stringify({
            ppdId: ppdData?.getPPDRFQDetails?.data?.quote?.ppdId,
            name: ppdData?.getPPDRFQDetails?.data?.quote?.ppdName,
            image: ppdData?.getPPDRFQDetails?.data?.quote?.ppdImage?.image,
          })
        );
        window.location.href='/app/message'
        // router.push('/app/message');
      } else {
        // toast.error('No Seller Exist!');
      }
    }
  }, [ppdData]);

  const RaisedProduct = RaisedData?.searchRFQ?.items;
  const getRaisedList = () => {
    setsearchloading(true);
    try {
      if (RaisedProduct) {
        if (PpdAccepredsearchParam === '') {
          const list = RaisedProduct?.map((item: any) => {
            if (item?.ppdRFQId || item?.ppdPoId) {
              return {
                successText: item?.quote?.quoteUpdated
                  ? 'Quote Updated'
                  : item?.quote?.newQuote
                  ? 'New Quote Received'
                  : '',
                title: 'PO ID:',
                title_value: `# ${item?.sellerPoId}`,
                subtitle1: item?.quote?.productName || 'N/A',
                items: item?.openRFQ
                  ? [
                      {
                        key: 'Sourcing Quantity: ',
                        value: `${item?.quantity} ${item?.unit}`,
                        index: 0,
                      },

                      {
                        key: 'Posted on: ',
                        value: moment(item?.createdAt)
                          .local()
                          .format('D-MMM-YY, HH:mm')
                          .toString(),
                        index: 1,
                      },
                    ]
                  : [
                      {
                        key: 'Sourcing Quantity: ',
                        value: `${item?.quantity} ${item?.unit}`,
                        index: 0,
                      },
                      {
                        key: 'Seller Name: ',
                        value: item?.sellerName || 'N/A',
                        index: 0,
                      },
                      {
                        key: 'Posted on: ',
                        value: moment(item?.createdAt)
                          .local()
                          .format('D-MMM-YY, HH:mm')
                          .toString(),
                        index: 1,
                      },
                      {
                        key: 'Overall Estimated Amount: ',
                        value:
                        formatDecimalPrice(item?.quote?.overallPrice)
                  
                      ,
                       
                        index: 1,
                      },
                    ],
                actions: [
                  !(item.ppdRFQId && !item?.ppdPoId)
                    ? {
                        type: 'outlined',
                        name: 'Message',
                        handler: () => {
                          // Handler function for the Message action when item.openRFQ is true
                          if (item?.ppdRFQId) {
                            setPpoId(item?.ppdRFQId);
                            setQuoteId(item?.quote?.id);
                          } else {
                            toast.error('No PPD Exist!');
                          }
                        },
                      }
                    : null,
                  {
                    type: 'outlined',
                    name:  item?.ppdRFQId && !item?.ppdPoId ?"View Quotes from PPD providers":'View Details',
                    handler: () => {
                      item?.ppdRFQId && !item?.ppdPoId
                        ?window.location.href= `/app/rfq/view-details/accepted/ppd/raised/${item?.ppdRFQId}`
                        // router.push(
                        //     `/app/rfq/view-details/accepted/ppd/raised/${item?.ppdRFQId}`
                        //   )
                        : item?.ppdRFQId && item?.ppdPoId
                        ? window.location.href=  `/app/rfq/view-details/accepted/ppd/received/${item?.ppdPoId}`
                        // router.push(
                        //     `/app/rfq/view-details/accepted/ppd/received/${item?.ppdPoId}`
                        //   )
                        : item?.ppdPoId
                        ? window.location.href=     `/app/rfq/view-details/accepted/ppd/received/${item?.ppdPoId}`
                        // router.push(
                        //     `/app/rfq/view-details/accepted/ppd/received/${item?.ppdPoId}`
                        //   )
                        : '';
                    },
                  },
                ],

                labels: [
                  {
                    name: item?.openRFQ ? 'Open RFQ' : 'Invited RFQ',
                    type: 'basic',
                  },
                  {
                    name: 'Seller',
                    type: 'basic',
                  },
                  {
                    name: 'Seller PO Received',
                    type: 'basic',
                  },
                  item?.ppdRFQId && {
                    name: 'PPD RFQ Raised',
                    type: 'basic',
                  },
                  item?.ppdPoId && {
                    name: 'PPD PO Received',
                    type: 'basic',
                  },
                ],
              };
            }
            return null;
          }).filter((item: any) => item !== null);
          setsearchloading(false);
          setppdAccepredDataList(list);
        } else {
          const filtered = RaisedProduct?.filter((product: any) => {
            const searchTerm = PpdAccepredsearchParam.toLowerCase();

            const matchesName = product.productName
              .toLowerCase()
              .includes(searchTerm);

            const matchesRFQID = product.sellerPoId
              ?.toLowerCase()
              .includes(searchTerm);
            return matchesName || matchesRFQID;
          });
          const FilteredData = filtered
            ?.map((item: any) => {
              if (item?.ppdRFQId || item?.ppdPoId) {
                return {
                  successText: item?.quote?.quoteUpdated
                  ? 'Quote Updated'
                  : item?.quote?.newQuote
                  ? 'New Quote Received'
                  : '',
                  title: 'PO ID:',
                  title_value: `# ${item?.sellerPoId}`,
                  subtitle1: item?.quote?.productName || 'N/A',
                  items: item?.openRFQ
                    ? [
                        {
                          key: 'Sourcing Quantity: ',
                          value: `${item?.quantity} ${item?.unit}`,
                          index: 0,
                        },

                        {
                          key: 'Posted on: ',
                          value: moment(item?.createdAt)
                            .local()
                            .format('D-MMM-YY, HH:mm')
                            .toString(),
                          index: 1,
                        },
                      ]
                    : [
                        {
                          key: 'Sourcing Quantity: ',
                          value: `${item?.quantity} ${item?.unit}`,
                          index: 0,
                        },
                        {
                          key: 'Seller Name: ',
                          value: item?.sellerName || 'N/A',
                          index: 0,
                        },
                        {
                          key: 'Posted on: ',
                          value: moment(item?.createdAt)
                            .local()
                            .format('D-MMM-YY, HH:mm')
                            .toString(),
                          index: 1,
                        },
                        {
                          key: 'Overall Estimated Amount: ',
                          value:
                          formatDecimalPrice(item?.quote?.overallPrice)
                        
                      ,
                          index: 1,
                        },
                      ],
                  actions: [
                    !(item.ppdRFQId && !item?.ppdPoId)
                      ? {
                          type: 'outlined',
                          name: 'Message',
                          handler: () => {
                            // Handler function for the Message action when item.openRFQ is true
                            if (item?.ppdRFQId) {
                              setPpoId(item?.ppdRFQId);
                              setQuoteId(item?.quote?.id);
                            } else {
                              toast.error('No PPD Exist!');
                            }
                          },
                        }
                      : null,
                    {
                      type: 'outlined',
                      name: 'View Details',
                      handler: () => {
                        item?.ppdRFQId && !item?.ppdPoId
                          ? window.location.href=  `/app/rfq/view-details/accepted/ppd/raised/${item?.ppdRFQId}`
                          // router.push(
                          //     `/app/rfq/view-details/accepted/ppd/raised/${item?.ppdRFQId}`
                          //   )
                          : item?.ppdRFQId && item?.ppdPoId
                          ? window.location.href=     `/app/rfq/view-details/accepted/ppd/received/${item?.ppdPoId}`
                          //  router.push(
                          //     `/app/rfq/view-details/accepted/ppd/received/${item?.ppdPoId}`
                          //   )
                          : item?.ppdPoId
                          ? window.location.href=   `/app/rfq/view-details/accepted/ppd/received/${item?.ppdPoId}`
                          // router.push(
                          //     `/app/rfq/view-details/accepted/ppd/received/${item?.ppdPoId}`
                          //   )
                          : '';
                      },
                    },
                  ],

                  labels: [
                    {
                      name: item?.openRFQ ? 'Open RFQ' : 'Invited RFQ',
                      type: 'basic',
                    },
                    {
                      name: 'Seller',
                      type: 'basic',
                    },
                    {
                      name: 'Seller PO Received',
                      type: 'basic',
                    },
                    item?.ppdRFQId && {
                      name: 'PPD RFQ Raised',
                      type: 'basic',
                    },
                    item?.ppdPoId && {
                      name: 'PPD PO Received',
                      type: 'basic',
                    },
                  ],
                };
              }
              return null;
            })
            .filter((item: any) => item !== null);
          setsearchloading(false);
          setppdAccepredDataList(FilteredData);
        }
      }
    } catch (error) {
      console.log(error);
      setsearchloading(false);
    }
  };
  useEffect(() => {
    if (RaisedProduct) {
      const timer = setTimeout(() => {
        getRaisedList();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [PpdAccepredsearchParam, acceptedPpdfilter, RaisedProduct]);
  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = ppdAccepredDataList.slice(
    indexOfFirstItem,
    indexOfLastItem
  );
  return (
    <>
      <Spinner show={loading || SearchLoading}>
        <div className="">
          <div className="container rfq-container1 p-0 m-0">
            {viewDetails && (
              <div className="d-flex justify-content-between detail-top-box2 ms-2 border-0">
                <div
                  className="d-flex align-items-center cursor-pointer back-arrow-container"
                  onClick={() => setViewDetails(false)}
                >
                  <i
                    className="fa fa-angle-left back-arrow"
                    style={{
                      fontSize: '25px',
                      marginRight: '10px',
                      color: '010101',
                    }}
                    aria-hidden="true"
                  ></i>
                  <h5 className="back-button m-0">Details</h5>
                </div>
              </div>
            )}
            {!viewDetails && ppdAccepredDataList?.length !== 0 ? (
              ppdAccepredDataList?.map((item: any) => (
                <RFQCard
                  data={item}
                  type="open"
                  key={item}
                  onView={() => {
                    window.location.href='/app/rfq-details/open-rfq'
                  }}
                    // router.push('/app/rfq-details/open-rfq')}
                />
              ))
            ) : (
              <div className="d-flex align-items-center justify-content-center py-10">
                <p className="f-16">No Data To Display</p>
              </div>
            )}
          </div>
        </div>
      </Spinner>
      {/* <br />
      <PaginatedItems
        itemsPerPage={itemsPerPage}
        items={ppdAccepredDataList}
        setItemOffset={setItemOffset}
      
      /> */}
    </>
  );
};

export default AcceptedPPD;
