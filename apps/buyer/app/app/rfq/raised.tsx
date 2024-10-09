'use client';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { toast } from 'react-hot-toast';
import { Spinner } from '@wtx/shared/ui';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import RFQCard from '../../../components/cards/rfq-card-1';
import ConfirmationModal from '../../../components/modal/confirmation-modal';
import { BUYER_GET_RFQ_LIST } from '../../../graphql/queries';
import CancelOpenRfq from '../../../components/modal/cancel-rfq-modal';
import PaginatedItems from 'apps/buyer/components/pagination/pagination';
import { formatDecimalPrice } from './accepted-action-needed';

const RaisedRFQ = (props: any) => {
  const router = useRouter();
  const [RiasedListData, setRaisedListData] = useState([]);
  const [open, setOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(5); // Set the number of items per page
  const [SearchLoading, setsearchloading] = useState<boolean>(false);
  const [rfqType, setRfqType] = useState<any>({});
  const { RaisedFilter, RiasedsearchParam } = props;
  const currentDate = new Date();
  const {
    loading,
    data: RaisedData,
    refetch,
  } = useQuery(BUYER_GET_RFQ_LIST, {
    variables: {
      input: RaisedFilter,
    },
  });

  const RaisedProduct = RaisedData?.searchRFQ?.items;
  const getRaisedList = () => {
    setsearchloading(true);
    try {
      if (RaisedProduct) {
        if (RiasedsearchParam === '') {
          const list = RaisedProduct?.map((item: any) => {
            return {
              title: 'RFQ ID:',
              title_value: `# ${item?.id}`,
              subtitle1: item?.productName,
              subtitle2: 'Quantity Ordered: ',
              subtitle2_value: `${item?.quantity} ${item?.unit}`,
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
                      key: 'Quantity Ordered: ',
                      value: `${item?.quantity} ${item?.unit}`,
                      index: 0,
                    },
                    {
                      key: 'Amount: ',
                      value:
                      formatDecimalPrice(item?.productUnitPrice * item?.quantity),
                      index: 0,
                    },
                    {
                      key: 'Sent to: ',
                      value: item?.sellerName,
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
                      key: 'RFQ Expiry Date: ',
                      value: moment(item?.expiryDate)
                        .local()
                        .format('D-MMM-YY, HH:mm')
                        .toString(),
                      index: 1,
                    },
                  ],

              actions: item?.openRFQ
                ? [
                    {
                      type: 'outlined',
                      name: 'Cancel RFQ',
                      handler: () => {
                        setCancelOpen(true);
                        setRfqType({
                          id: item?.id,
                          type: item?.openRFQ ? 'Open' : 'Invited',
                        });
                      },
                    },
                    {
                      type: 'outlined',
                      name: 'View Details',
                      handler: () => {
                        window.location.href= `/app/rfq/view-details/raised/open/${item?.id}`
                        // router.push(
                        //   `/app/rfq/view-details/raised/open/${item?.id}`
                        // );
                      },
                    },
                  ]
                : [
                    {
                      type: 'outlined',
                      name:
                        currentDate > new Date(item?.expiryDate)
                          ? 'Raise Again'
                          : 'Cancel RFQ',
                      handler: () => {
                        if (!(currentDate > new Date(item?.expiryDate))) {
                          setCancelOpen(true);
                          setRfqType({
                            id: item?.id,
                            type: item?.openRFQ ? 'Open' : 'Invited',
                          });
                        } else {
                          window.location.href=`/app/rfq/raise-again/${item?.id}/${
                              item?.openRFQ ? 'Open' : 'Invited'
                            }`
                          // router.push(
                          //   `/app/rfq/raise-again/${item?.id}/${
                          //     item?.openRFQ ? 'Open' : 'Invited'
                          //   }`
                          // );
                        }
                      },
                    },
                    {
                      type: 'outlined',
                      name: 'View Details',
                      handler: () => {
                        window.location.href=     `/app/rfq/view-details/raised/invited/${item?.id}`
                        // router.push(
                        //   `/app/rfq/view-details/raised/invited/${item?.id}`
                        // );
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
                  name:
                    item?.expiryDate !== null &&
                    currentDate > new Date(item?.expiryDate)
                      ? 'Expired'
                      : 'Active',
                  type:
                    item?.expiryDate !== null &&
                    currentDate > new Date(item?.expiryDate)
                      ? 'error'
                      : 'success',
                },
              ],
            };
          });
          setsearchloading(false);
          setRaisedListData(list);
        } else {
          const filtered = RaisedProduct?.filter((product: any) => {
            const searchTerm = RiasedsearchParam.toLowerCase();

            const matchesName = product.productName
              .toLowerCase()
              .includes(searchTerm);

            const matchesRFQID = product.id?.toLowerCase().includes(searchTerm);
            return matchesName || matchesRFQID;
          });
          const FilteredData = filtered?.map((item: any) => {
            return {
              title: 'RFQ ID:',
              title_value: `# ${item?.id}`,
              subtitle1: item?.productName,
              subtitle2: 'Quantity Ordered: ',
              subtitle2_value: `${item?.quantity} ${item?.unit}`,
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
                      key: 'Quantity Ordered: ',
                      value: `${item?.quantity} ${item?.unit}`,
                      index: 0,
                    },
                    {
                      key: 'Amount: ',
                      value:
                      formatDecimalPrice(item?.productUnitPrice * item?.quantity),
                    
                      index: 0,
                    },
                    {
                      key: 'Sent to: ',
                      value: item?.sellerName,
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
                      key: 'RFQ Expiry Date: ',
                      value: moment(item?.expiryDate)
                        .local()
                        .format('D-MMM-YY, HH:mm')
                        .toString(),
                      index: 1,
                    },
                  ],

              actions: item?.openRFQ
                ? [
                    {
                      type: 'outlined',
                      name: 'Cancel RFQ',
                      handler: () => {
                        setCancelOpen(true);
                        setRfqType({
                          id: item?.id,
                          type: item?.openRFQ ? 'Open' : 'Invited',
                        });
                      },
                    },
                    {
                      type: 'outlined',
                      name: 'View Details',
                      handler: () => {
                        window.location.href= `/app/rfq/view-details/raised/open/${item?.id}`
                        // router.push(
                        //   `/app/rfq/view-details/raised/open/${item?.id}`
                        // );
                      },
                    },
                  ]
                : [
                    {
                      type: 'outlined',
                      name:
                        currentDate > new Date(item?.expiryDate)
                          ? 'Raise Again'
                          : 'Cancel RFQ',
                      handler: () => {
                        if (!(currentDate > new Date(item?.expiryDate))) {
                          setCancelOpen(true);
                          setRfqType({
                            id: item?.id,
                            type: item?.openRFQ ? 'Open' : 'Invited',
                          });
                        } else {
                          window.location.href=`/app/rfq/raise-again/${item?.id}/${
                              item?.openRFQ ? 'Open' : 'Invited'
                            }`
                          // router.push(
                          //   `/app/rfq/raise-again/${item?.id}/${
                          //     item?.openRFQ ? 'Open' : 'Invited'
                          //   }`
                          // );
                        }
                      },
                    },
                    {
                      type: 'outlined',
                      name: 'View Details',
                      handler: () => {
                        window.location.href= 
                          `/app/rfq/view-details/raised/invited/${item?.id}`
                        
                        // router.push(
                        //   `/app/rfq/view-details/raised/invited/${item?.id}`
                        // );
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
                  name:
                    item?.expiryDate !== null &&
                    currentDate > new Date(item?.expiryDate)
                      ? 'Expired'
                      : 'Active',
                  type:
                    item?.expiryDate !== null &&
                    currentDate > new Date(item?.expiryDate)
                      ? 'error'
                      : 'success',
                },
              ],
            };
          });
          setsearchloading(false);
          setRaisedListData(FilteredData);
        }
      }
    } catch (error) {
      console.log(error);
      setsearchloading(false);
    }
  };
  console.log('RiasedListData', RiasedListData);
  useEffect(() => {
    if (RaisedProduct) {
      const timer = setTimeout(() => {
        getRaisedList();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [RiasedsearchParam, RaisedFilter, RaisedProduct]);
  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = RiasedListData.slice(indexOfFirstItem, indexOfLastItem);
  return (
    <>
      <Spinner show={loading || SearchLoading}>
        <div className="container rfq-container1 p-0 m-0">
          {RiasedListData?.length !== 0 ? (
            RiasedListData?.map((item: any) => (
              <RFQCard
                data={item}
                type="open"
                key={item}
                onView={() => 
                {
                  window.location.href='/app/rfq-details/open-rfq'
                  // routerr.push('/app/rfq-details/open-rfq')
                }
                }
              />
            ))
          ) : (
            <div className="d-flex align-items-center justify-content-center py-10">
              <p className="f-16">No Data To Display</p>
            </div>
          )}
        </div>
        {open && (
          <ConfirmationModal
            title="Cancel Confirmation"
            subtitle="Are you sure you want to cancel this RFQ?"
            btnName1="Yes"
            btnName2="No"
            onClose={() => setOpen(false)}
            successHandler={() => {
              toast.success('RFQ cancelled successfully!');
              setOpen(false);
              setCancelOpen(false);
            }}
          />
        )}
        {cancelOpen && (
          <CancelOpenRfq
            rfqId={rfqType?.id}
            refetch={refetch}
            rfqType={rfqType?.type}
            onClose={() => setCancelOpen(false)}
            onOpen={() => {
              setOpen(true);
              setCancelOpen(false);
            }}
          />
        )}
      </Spinner>
      {/* <br />
      <PaginatedItems
        itemsPerPage={itemsPerPage}
        items={RiasedListData}
        setItemOffset={setItemOffset}
      /> */}
    </>
  );
};

export default RaisedRFQ;
