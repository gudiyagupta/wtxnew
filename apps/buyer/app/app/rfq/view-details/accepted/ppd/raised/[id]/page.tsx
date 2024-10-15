'use client';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import 'react-datepicker/dist/react-datepicker.css';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';
import toast from 'react-hot-toast';

import { TableHeader } from '../../../../../../../../components/table-header/TableHeader';
import ViewDetailsCard from '../../../../../../../../components/cards/rfq-card';
import AcceptedPpdDetailFilter from '../../../../../../../../components/modal/accepted-ppd-detail-filter';
import { GET_ONGOING_OPEN_RFQ_QUOTE } from '../../../../../../../../graphql/queries';
import PaginatedItems from 'apps/buyer/components/pagination/pagination';
import { formatDecimalPrice } from 'apps/buyer/app/app/rfq/accepted-action-needed';

type Props = {
  params: { id: string };
};
export default function Id({ params }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [openlistData, setOpenListData] = useState([]);
  const [OpenSearch, SetopenSearch] = useState<string>('');
  const [SearchLoading, setsearchloading] = useState<boolean>(true);
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(5); // Set the number of items per page
  const [ppdDetailFilter, SetPpdDetailFilter] = useState<any>({
    rfqType: 'PPD',
    sort: 'NEW_TO_OLD',
  });
  const [SelectppdDetailFilter, setSelectPpdDetailFIlter] = useState<any>({
    rfqType: 'PPD',
    sort: 'NEW_TO_OLD',
  });
  const [PpdDetailCustomSelected, setPpdDetailCustomSelected] = useState(false);
  const RfqId: any = params.id;
  const { loading, data: QueteData } = useQuery(GET_ONGOING_OPEN_RFQ_QUOTE, {
    variables: {
      input: ppdDetailFilter,
    },
    skip: !ppdDetailFilter?.rfqId,
  });
  const OnGoing_Rfq_Detail = QueteData?.getQuotesRFQ?.items;
  const getRaisedList = () => {
    setsearchloading(true);
    try {
      if (OnGoing_Rfq_Detail) {
        if (OpenSearch === '') {
          const list = OnGoing_Rfq_Detail?.filter(
            (item1: any) => item1?.quoteStatus !== 'Rejected'
          )?.map((item: any) => {
            return {
              successText: item?.quoteUpdated
                ? 'Quote Updated'
                : item?.newQuote
                ? 'New Quote Received'
                : '',
              image: 'https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png',
              productId: item?.productId,
              title: 'Quote ID: ',
              title_value: `# ${item?.id}` || 'N/A',
              items: [
                {
                  key: 'Sent By: ',
                  value: item?.ppdName || 'N/A',
                  index: 0,
                  verified: item?.sellerVerified ? true : false,
                },
                // {
                //   key: 'Product Name: ',
                //   value: item?.productName || 'N/A',
                //   index: 1,
                // },
                {
                  key: 'Sent Date: ',
                  value: moment(item?.createdAt)
                    .local()
                    .format('D-MMM-YY, HH:mm')
                    .toString(),
                  index: 1,
                },
                // {
                //   key: 'Product Rating: ',
                //   value: item?.productRating || 0,
                //   index: 2,
                // },
                {
                  key: 'Overall Estimated Amount: ',
                  value: formatDecimalPrice(item?.overallPrice) || 'N/A',
                  index: 2,
                },
              ],
              actions: [
                {
                  type: 'outlined',
                  name: 'Message',
                  handler: () => {
                    // Handler function for the Message action when item.openRFQ is true
                    if (item?.ppdId) {
                      localStorage.setItem(
                        'mDetails',
                        JSON.stringify({
                          ppdId: item?.ppdId,
                          name: item?.ppdName,
                          image: item?.ppdImage?.image,
                        })
                      );
                      window.location.href='/app/message'
                      // GTI
                      // routerr.push('/app/message');
                    } else {
                      toast.error('No PPD Exist!');
                    }
                  },
                },
                {
                  type: 'outlined',
                  name: 'View Quote',
                  handler: () => {
                    window.location.href=  `/app/rfq/view-details/accepted/ppd/quote/${RfqId}/${item?.id}`
                    // GTI
                    // routerr.push(
                    //   `/app/rfq/view-details/accepted/ppd/quote/${RfqId}/${item?.id}`
                    // );
                  },
                },
              ],
            };
          });
          setsearchloading(false);
          setOpenListData(list);
        } else {
          const filtered = OnGoing_Rfq_Detail?.filter(
            (item1: any) => item1?.quoteStatus !== 'Rejected'
          )?.filter((product: any) => {
            const searchTerm = OpenSearch.toLowerCase();

            const matchesName = product.productName
              .toLowerCase()
              .includes(searchTerm);

            const matchesRFQID = product.id?.toLowerCase().includes(searchTerm);
            return matchesName || matchesRFQID;
          });
          const FilteredData = filtered?.map((item: any) => {
            return {
              successText: item?.quoteUpdated ? 'Quote updated!' : '',
              image: 'https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png',
              productId: item?.productId,
              title: 'Quote ID: ',
              title_value: `# ${item?.id}` || 'N/A',
              items: [
                {
                  key: 'Sent By: ',
                  value: item?.ppdName || 'N/A',
                  index: 0,
                  verified: item?.sellerVerified ? true : false,
                },
                // {
                //   key: 'Product Name: ',
                //   value: item?.productName || 'N/A',
                //   index: 1,
                // },
                {
                  key: 'Sent Date: ',
                  value: moment(item?.createdAt)
                    .local()
                    .format('D-MMM-YY, HH:mm')
                    .toString(),
                  index: 1,
                },
                // {
                //   key: 'Product Rating: ',
                //   value: item?.productRating || 0,
                //   index: 2,
                // },
                {
                  key: 'Overall Estimated Amount: ',
                  value: formatDecimalPrice(item?.overallPrice) || 'N/A',
                  index: 2,
                },
              ],
              actions: [
                {
                  type: 'outlined',
                  name: 'Message',
                  handler: () => {
                    // Handler function for the Message action when item.openRFQ is true
                    if (item?.ppdId) {
                      localStorage.setItem(
                        'mDetails',
                        JSON.stringify({
                          ppdId: item?.ppdId,
                          name: item?.ppdName,
                          image: item?.ppdImage?.image,
                        })
                      );
                      window.location.href='/app/message'
                      // GTI
                      // routerr.push('/app/message');
                    } else {
                      toast.error('No PPD Exist!');
                    }
                  },
                },
                {
                  type: 'outlined',
                  name: 'View Quote',
                  handler: () => {
                    window.location.href= `/app/rfq/view-details/accepted/ppd/quote/${RfqId}/${item?.id}`
                    // GTI
                    // routerr.push(
                    //   `/app/rfq/view-details/accepted/ppd/quote/${RfqId}/${item?.id}`
                    // );
                  },
                },
              ],
            };
          });
          setsearchloading(false);
          setOpenListData(FilteredData);
        }
      }
    } catch (error) {
      console.log(error);
      setsearchloading(false);
    }
  };
  useEffect(() => {
    if (RfqId) {
      SetPpdDetailFilter({ ...ppdDetailFilter, rfqId: RfqId });
    }
  }, [RfqId]);
  useEffect(() => {
    if (OnGoing_Rfq_Detail) {
      const timer = setTimeout(() => {
        getRaisedList();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [OpenSearch, ppdDetailFilter, OnGoing_Rfq_Detail]);
  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = openlistData.slice(indexOfFirstItem, indexOfLastItem);
  return (
    <>
      <Spinner show={loading || SearchLoading}>
        <div>
          <div className="container rfq-container1 p-0 m-0">
            <div className="d-flex flex-column flex-sm-row justify-content-end w-100 align-items-center mb-n5 mt-n2">
              <div className="w-100 w-sm-75">
                <TableHeader
                  isCalendar={false}
                  customFilter
                  statusOptions={['Filter 1']}
                  onFilter={() => {
                    setOpen(!open);
                  }}
                  SearchValue={OpenSearch}
                  onChange={(e: any) => {
                    SetopenSearch(e.target.value);
                  }}
                  searchPlaceholder="Search By Name ,Id"
                />
              </div>

              {/* <button
                onClick={() => router.push('/app/rfq/raise-open-rfq')}
                className="btn-filled width-140px ms-1"
              >
                Raise Open RFQ
              </button> */}
            </div>
            <div className="d-flex justify-content-between detail-top-box2 ms-2">
              <div
                className="d-flex align-items-center cursor-pointer back-arrow-container mt-2"
                onClick={() =>{
                  window.location.href='/app/rfq'
// GTI
                  // routerr.push('/app/rfq')}
                }
                }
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
                <h5 className="back-button m-0">View Details</h5>
              </div>
            </div>

            {openlistData?.length !== 0 ? (
              openlistData?.map((item) => (
                <>
                  <ViewDetailsCard
                    data={item}
                    type="open"
                    supportLogo={true}
                    key={item}
                    onView={() =>{
                      window.location.href='/app/rfq-details/open-rfq'
                    } }
                    // GTI
                    // routerr.push('/app/rfq-details/open-rfq')}
                  />
                </>
              ))
            ) : (
              <div className="d-flex align-items-center justify-content-center py-10">
                <p className="f-16">No Data To Display</p>
              </div>
            )}
          </div>
        </div>
      </Spinner>
      {open && (
        <AcceptedPpdDetailFilter
          RfqId={RfqId}
          PpdDetailCustomSelected={PpdDetailCustomSelected}
          setPpdDetailCustomSelected={setPpdDetailCustomSelected}
          SetPpdDetailFilter={SetPpdDetailFilter}
          SelectppdDetailFilter={SelectppdDetailFilter}
          setSelectPpdDetailFIlter={setSelectPpdDetailFIlter}
          onClose={() => setOpen(false)}
        />
      )}
      {/* <br />
      <PaginatedItems
        itemsPerPage={itemsPerPage}
        items={openlistData}
        setItemOffset={setItemOffset}
      /> */}
    </>
  );
}
