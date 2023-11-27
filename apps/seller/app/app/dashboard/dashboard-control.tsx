'use client'
import { API, GraphQLQuery } from '@aws-amplify/api';
import { useEffect, useState } from 'react'
import { Spinner } from '@wtx/shared/ui';
import DoughnutChart from 'libs/shared/ui/src/lib/chart/chart';
import VerifySeller from 'apps/seller/components/verify-seller/verify-seller';

const DashboardControl = () => {
    const [currentSeller, setCurrentSeller] = useState<any>()
    const [ordersData, setOrdersData] = useState<any>([])
    const [chatObject, setChatObject] = useState<any>()
    const [totalOrders, setTotalOrders] = useState(0)
    const [spinner, showSpinner] = useState<boolean>(true)

    useEffect(() => {
        let temp = (JSON.parse(localStorage?.getItem('seller') || ''))
        setCurrentSeller(temp)
    }, [])

    useEffect(() => {
        if (currentSeller?.sellerId) {
            const fetchData = async () => {
                await getData();
            };

            fetchData();
        }
    }, [currentSeller]);

    useEffect(() => {
        if (ordersData?.length > 0) {
            const statusCount = countOrderStatus();
            const resultObject = createResultObject(statusCount);
            setChatObject(resultObject);
        }
    }, [ordersData]);

    const getData = async (nextToken: string | null = null) => {
        let count = 0;
        do {
            const result: any = await numberOfOrders(nextToken);
            setOrdersData([...ordersData, ...result?.data]);
            count += result?.total
            nextToken = result?.nextToken;
        } while (nextToken);
        setTotalOrders(count);
        showSpinner(false)
    }

    const numberOfOrders = async (token: string | null) => {
        try {
            const res = await API.graphql<GraphQLQuery<any>>({
                query: searchOrders,
                variables: { limit: 1000, nextToken: token, filter: { sellerId: { eq: currentSeller?.sellerId } } }
            })
            return { data: res?.data?.searchOrders?.items, nextToken: res?.data?.searchOrders?.nextToken, total: res?.data?.searchOrders?.items?.length };
        } catch (err) {
            console.log(err)
            showSpinner(false)
        }
    }

    const countOrderStatus = () => {
        const statusCounts: any = {
            OPEN: 0,
            READY_FOR_PICKUP: 0,
            IN_TRANSIT: 0,
            DELIVERED: 0,
            RETURNED: 0,
            CLOSED: 0,
            CANCELLED: 0
        };

        ordersData.forEach((order: any) => {
            statusCounts[order.orderStatus]++;
        });

        return statusCounts;
    }

    const createResultObject = (statusCounts: any) => {
        const dataSet = Object.values(statusCounts);
        const labels = Object.keys(statusCounts);
        return {
            dataSet,
            labels
        };
    }

    return (
        <section>
            <div className='card bg-light border-0 rounded-top' style={{ backgroundImage: 'url(https://freshcart.codescandy.com/assets/images/slider/slider-image-1.jpg)', backgroundRepeat: 'no-repeat', backgroundSize: 'cover', backgroundPosition: 'right' }}>
                <div className='card-body p-lg-12'>
                    <h1>Welcome back!</h1>
                </div>
            </div>
            <div className=''>
                <Spinner show={spinner}>
                    {
                        (!currentSeller?.seller?.verified || !currentSeller?.seller?.active) &&
                        <VerifySeller />
                    }
                    <div className='col-xl-6 py-3'>
                        <div className='card'>
                            <div className='card-header'>
                                <h4 className='card-header-title py-2 m-0'>{totalOrders > 0 ? `Total Orders ${totalOrders}` : 'No Orders'}</h4>
                            </div>
                            <div className={`card-body`}>
                                <DoughnutChart data={chatObject || {}} total={ordersData?.length} />
                            </div>
                        </div>
                    </div>
                </Spinner>
            </div>
        </section>
    );
};

export default DashboardControl;

const searchOrders = /* GraphQL */ `
  query SearchOrders(
    $filter: SearchableOrderFilterInput
    $sort: [SearchableOrderSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableOrderAggregationInput]

  ) {
    searchOrders(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        buyer {
          name
        }
        orderDate
        createdAt
        orderStatus
        total
        code
      }
      total
      nextToken
    }
  }
`;
