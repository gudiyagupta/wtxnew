'use client';
// third-party
import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import toast from 'react-hot-toast';
// custom
import { Spinner } from '@wtx/shared/ui';
import { TableHeader } from '../../../../../../../components/table-header/TableHeader';
import ViewDetailsCard from '../../../../../../../components/cards/rfq-card';
import RFQFilterComponent from '../../../../RFQFilterComponent';
// api
import { GET_ONGOING_OPEN_RFQ_QUOTE } from '../../../../../../../graphql/queries';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_RFQSELLER_ONGOINGVIEWQUOTE } from 'apps/buyer/constants/mix_panel_constant';
import { formatDecimalPrice, getMatchBreakdownTooltip, getMatchScore } from 'apps/buyer/utils/functions';

type Props = {
  params: { id: string };
};
export default function Id({ params }: Props) {
  const RfqId: string = params?.id;

  const [openlistData, setOpenListData] = useState([]);
  const [OpenSearch, SetopenSearch] = useState<string>('');
  const [SearchLoading, setsearchloading] = useState<boolean>(true);

  // RFQ filter inputs
  const [filterInput, setFilterInput] = useState<any>({
    sort: 'NEW_TO_OLD',
    rankSort:true
  });

  // API - ongoing RFQ quote list
  const { loading, data: QueteData } = useQuery(GET_ONGOING_OPEN_RFQ_QUOTE, {
    variables: {
      input: {
        rfqId: RfqId,
        rfqType: 'Seller',
        ...filterInput,
      },
    },
    skip: !RfqId,
    fetchPolicy: 'network-only',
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
              image: item?.productImage,
              productId: item?.productId,
              title: 'Quote ID: ',
                  matchScore: getMatchScore(item.rank, item.totalScore, OnGoing_Rfq_Detail.length,filterInput?.rankSort),
                //  matchScore:getMatchScore(item?.rank,item?.totalScore),
                   tooltipText :getMatchBreakdownTooltip(item),
              title_value: ` ${item?.id}` || 'N/A',
              items: [
                {
                  key: 'Sent By: ',
                  value: item?.sellerName || 'N/A',
                  index: 0,
                  verified: item?.sellerVerified ? true : false,
                },
                {
                  key: 'Product Name: ',
                  value: item?.productName || 'N/A',
                  index: 1,
                },
                {
                  key: 'Sent Date: ',
                  value: moment(item?.createdAt)
                    .local()
                    .format('D-MMM-YY, HH:mm')
                    .toString(),
                  index: 1,
                },
                {
                  key: 'Product Rating: ',
                  value: item?.averageRating || 0,
                  index: 2,
                },
                {
                  key: 'Overall Estimated Amount: ',
                  value: formatDecimalPrice(item?.overallPrice) || 'N/A',
                  index: 2,
                },
              ],
              labels: [
                ...(item?.isSampleOrder
                  ? [
                      {
                        name: 'Sample Product',
                        type: 'basic',
                      },
                    ]
                  : []),
              ],
              actions: [
                {
                  type: 'outlined',
                  name: 'Message',
                  handler: () => {
                    // Handler function for the Message action when item.openRFQ is true
                    if (item?.sellerId) {
                      localStorage.setItem(
                        'mDetails',
                        JSON.stringify({
                          sellerId: item?.sellerId,
                          name: item?.sellerName,
                          image: item?.sellerImage?.image,
                        })
                      );
                      window.location.href = '/app/message';
                      // GTI
                      // routerr.push('/app/message');
                    } else {
                      toast.error('No Seller Exist!');
                    }
                  },
                },
                {
                  type: 'outlined',
                  name: 'View Quote',
                  handler: () => {
                    window.location.href = `/app/rfq/view-details/ongoing/quote/${RfqId}/${item?.id}`;
                    trackMixpanelEvent(BUYER_RFQSELLER_ONGOINGVIEWQUOTE, {
                      quoteId: item?.id,
                    });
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
              image: item?.productImage,
              productId: item?.productId,
              title: 'Quote ID: ',
              title_value: ` ${item?.id}` || 'N/A',
               matchScore: getMatchScore(item.rank, item.totalScore, OnGoing_Rfq_Detail.length,filterInput?.rankSort),
              // matchScore:getMatchScore(item?.rank,item?.totalScore),
                tooltipText :getMatchBreakdownTooltip(item),
              items: [
                {
                  key: 'Sent By: ',
                  value: item?.sellerName || 'N/A',
                  index: 0,
                  verified: item?.sellerVerified ? true : false,
                },
                {
                  key: 'Product Name: ',
                  value: item?.productName || 'N/A',
                  index: 1,
                },
                {
                  key: 'Sent Date: ',
                  value: moment(item?.createdAt)
                    .local()
                    .format('D-MMM-YY, HH:mm')
                    .toString(),
                  index: 1,
                },
                {
                  key: 'Product Rating: ',
                  value: item?.productRating || 0,
                  index: 2,
                },
                {
                  key: 'Overall Estimated Amount: ',
                  value: formatDecimalPrice(item?.overallPrice) || 'N/A',
                  index: 2,
                },
              ],
              labels: [
                ...(item?.isSampleOrder
                  ? [
                      {
                        name: 'Sample Product',
                        type: 'basic',
                      },
                    ]
                  : []),
              ],
              actions: [
                {
                  type: 'outlined',
                  name: 'Message',
                  handler: () => {
                    // Handler function for the Message action when item.openRFQ is true
                    if (item?.sellerId) {
                      localStorage.setItem(
                        'mDetails',
                        JSON.stringify({
                          sellerId: item?.sellerId,
                          name: item?.sellerName,
                          image: item?.sellerImage?.image,
                        })
                      );
                      window.location.href = '/app/message';
                      // GTI
                      // routerr.push('/app/message');
                    } else {
                      toast.error('No Seller Exist!');
                    }
                  },
                },
                {
                  type: 'outlined',
                  name: 'View Quote',
                  handler: () => {
                    window.location.href = `/app/rfq/view-details/ongoing/quote/${RfqId}/${item?.id}`;
                    trackMixpanelEvent(BUYER_RFQSELLER_ONGOINGVIEWQUOTE, {
                      quoteId: item?.id,
                    });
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

  // search value
  useEffect(() => {
    if (OnGoing_Rfq_Detail) {
      const timer = setTimeout(() => {
        getRaisedList();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [OpenSearch, OnGoing_Rfq_Detail]);

  return (
    <>
      <div>
        <div className="d-flex flex-column flex-sm-row justify-content-end w-100 align-items-center mb-n5 mt-10 mt-md-2">
          <div className="w-100 w-sm-75">
            <TableHeader
              isCalendar={false}
              searchPlaceholder="Search By Name, Id"
              SearchValue={OpenSearch}
              onChange={(e: any) => {
                SetopenSearch(e?.target?.value);
              }}
            />
          </div>
        </div>

        <div className="d-flex justify-content-between detail-top-box2 ms-2">
          <div
            className="d-flex align-items-center cursor-pointer back-arrow-container mt-2"
            onClick={() => {
              window.location.href = '/app/rfq';
            }}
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

        <div className="row container rfq-container1 p-0 m-0  mt-2">
          {/* RFQ filter */}
          <div className="col-12 col-md-2 pt-5  border-left-bottom">
            <RFQFilterComponent
              filterProps={filterInput}
              setFilterProps={setFilterInput}
              showRating
              showPriceRange
              isQuoteList
              showUpdateType
              showrankType
            />
          </div>
          <div
            className={`col-12 col-md-9 ms-md-8 ${
              openlistData && openlistData?.length > 0
                ? 'vh-100 overflow-auto'
                : ''
            } `}
          >
            <Spinner show={loading || SearchLoading}>
              {openlistData?.length !== 0 ? (
                openlistData?.map((item) => (
                  <>
                    <ViewDetailsCard
                      data={item}
                      type="open"
                      key={item}
                      onView={() => {
                        window.location.href = '/app/rfq-details/open-rfq';
                      }}
                    />
                  </>
                ))
              ) : (
                <div className="align-content-center h-100 justify-content-center py-3 text-center">
                  <h3 className="m-0 text-muted py-4">
                    <i className="fa fa-warning me-2" />
                    No List Found
                  </h3>
                </div>
              )}
            </Spinner>
          </div>
        </div>
      </div>
    </>
  );
}
