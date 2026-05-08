'use client';
import { useEffect, useState } from 'react';
import { useLazyQuery, useQuery, useMutation } from '@apollo/client';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Spinner } from '@wtx/shared/ui';
import { toast } from 'react-hot-toast';

// Static imports
import {
  DELETE_SECONDARY_ORDER,
  GENERATE_LABEL,
  GET_ORDER_DETAILS,
  SECONDARY_ORDER_DETAIL,
} from '../../../../graphql/queries';
import AddReview from '../add-review';
import QRCodeModal from '../../../../components/modal/qr-code-modal';
import NftCardPreview from 'apps/buyer/app/(todo)/nft-preview/page';
import NftReceivedCard from 'apps/buyer/app/(todo)/nft-received/page';
import OrderDetailModal from '../OrderDetailModal';
import {
  UPDATE_ORDER_STATUS,
  GENERATE_BUYER_QR,
  UPDATE_ONHOLD_STATUS,
} from 'apps/buyer/graphql/queries/order';
import ViewQRModal from 'apps/buyer/components/modal/ViewQRModal';
import ConfirmationModal from 'apps/buyer/components/modal/confirmation-modal';
import { initializeSocketListeners } from 'apps/buyer/utils/SocketData';
import { socket } from 'apps/buyer/utils/socket';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import {
  BUYER_ORDER_HISTORY_PRIMARY_ORDER_GENERATE_LABEL,
  BUYER_ORDER_HISTORY_VIEW_PRIMARY_NFTCARD_DETAIL,
} from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import Cookies from 'js-cookie';
import { useConvertedPrice } from 'apps/buyer/utils/currency';
import PrimaryOrderDetailsSection from './components/primary-order-details-section';
import SecondaryOrderDetailsSection from './components/secondary-order-details-section';

type Props = {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

export default function Id({ params }: Props) {
  const pathName = usePathname();
  const [openModal, SetOpenModel] = useState<any>(null);
  const [showNft, setShowNft] = useState<boolean>(false);
  const [openQRModal, setOpenQRModal] = useState<boolean>(false);
  const [showNftReceivedCard, setshowNftReceivedCard] = useState(false);
  const [flipped, setFlipped] = useState(true);
  const [order, setOrder] = useState<any>();
  const [acceptOpen, setAcceptOpen] = useState(false);
  const [vanished, setVanished] = useState(false);
  const [initial, setInitial] = useState(false);
  const [isflyDown, setFlyDown] = useState(true);
  const [isLoadingFirst, setIsLoadingFirst] = useState(true);

  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);

  // QR states
  const [showQrModal, setShowQrModal] = useState(false);
  const [generateData, setGenerateData] = useState<any>();
  const [userId, setUserId] = useState('');

  const searchParams = useSearchParams();
  useSocketHook(pathName);
  const router = useRouter();
  const orderId: any = params.id;
  const PoType = searchParams.get('PoType');

  // b2b apis
  const [updateOrderStatusAction] = useMutation(UPDATE_ORDER_STATUS);
  const [updateOrder] = useMutation(UPDATE_ONHOLD_STATUS);
  const [generateBuyerQRAction] = useMutation(GENERATE_BUYER_QR);
  const [deleteOrder] = useMutation(DELETE_SECONDARY_ORDER);
  useEffect(() => {
    // Fetch userid
    const userid = Cookies.get('userId') || '';
    setUserId(userid);
  }, []);
  const {
    data,
    loading,
    refetch: refetchOrderDetails,
  } = PoType === 'Secondary'
      ? useQuery(SECONDARY_ORDER_DETAIL, {
        variables: {
          secondaryOrderDetailsForBuyerId: orderId.toString(),
        },
      })
      : useQuery(GET_ORDER_DETAILS, {
        variables: {
          getOrderId: orderId.toString(),
        },
      });

  // const [GenerateLabel, { data: labelData, error }] =
  //   useLazyQuery(GENERATE_LABEL);
  const [GenerateLabel] = useLazyQuery(GENERATE_LABEL, {
    onCompleted: (labelData) => {
      if (labelData?.generateLabel?.success) {
        toast.success(labelData?.generateLabel?.message);
      } else {
        toast.error(labelData?.generateLabel?.message);
      }
    },
    onError: () => {
      toast.error('Failed to generate label');
    },
  });
  useEffect(() => {
    if (data) {
      setOrder(
        PoType === 'Secondary'
          ? data?.SecondaryOrderDetailsForBuyer?.data
          : data?.getOrder?.data
      );
    }
  }, [data]);
  const getOrderStatus = () => {
    switch (order?.orderStatus) {
      case 'PAYMENT_INITIATED':
        return { name: 'Payment Initiated', class: 'status_open' };
      case 'PAYMENT_FAILED':
        return { name: 'Payment Failed', class: 'status_open' };
      case 'OPEN':
        return { name: 'Open', class: 'status_open' };
      case 'READY_FOR_PICKUP_PPD':
        return { name: 'Ready for pickup ppd', class: 'status_pickup' };
      case 'READY_FOR_PICKUP_SELLER':
        return { name: 'Ready for pickup seller', class: 'status_pickup' };
      case 'READY_FOR_PICKUP_BUYER':
        return { name: 'Ready for pickup buyer', class: 'status_pickup' };
      case 'PROCESSING':
        return { name: 'processing', class: 'status_open' };
      case 'PROCESS':
        return { name: 'process', class: 'status_open' };
      case 'ON_HOLD':
        return { name: 'On Hold', class: 'status_open' };
      case 'IN_TRANSIT_PPD':
        return { name: 'In transit ppd', class: 'status_transnit' };
      case 'IN_TRANSIT':
        return { name: 'In transit', class: 'status_transnit' };
      case 'DELIVERED':
        return { name: 'Delivered', class: 'status_delivered' };
      case 'RETURNED':
        return { name: 'Returned', class: 'status_returned' };
      case 'CANCELLED':
        return { name: 'Cancelled', class: 'status_returned' };
      default:
        return;
    }
  };
  const handleGenerateLabel = () => {
    GenerateLabel({
      variables: {
        poId: orderId.toString(),
      },
    });
    trackMixpanelEvent(BUYER_ORDER_HISTORY_PRIMARY_ORDER_GENERATE_LABEL, {
      poId: orderId.toString(),
    });
  };
  const handleClick = () => {
    if (!flipped) {
      setFlipped(true);
    }
  };

  // function to handle view card preview
  const handleViewCardClick = () => {
    trackMixpanelEvent(BUYER_ORDER_HISTORY_VIEW_PRIMARY_NFTCARD_DETAIL);
    if (isLoadingFirst) {
      const toastId = toast.loading('Loading..');
      setTimeout(() => {
        setShowNft(true);
        toast.dismiss(toastId);
        setIsLoadingFirst(false);
      }, 3000);
    } else {
      setShowNft(true);
    }
  };
  const { convertPrice } = useConvertedPrice();
  // function to handle ready for pickup buyer
  const handleReadyForPickUpBuyer = async (id: string) => {
    if (!id) {
      toast.error('Order ID is required');
      return;
    }
    // api call - change order status open to ready to pickup buyer
    const { data } = await updateOrderStatusAction({
      variables: {
        poId: id,
      },
    });

    // handle response
    if (!data.updateOrderStatus.success)
      toast.error(data?.updateOrderStatus?.message);
    else {
      toast.success(data?.updateOrderStatus?.message);
      // refetch order details
      refetchOrderDetails();
    }
  };
  const handleOnholdStatus = async (id: string, status: string) => {
    if (!id) {
      toast.error('Order ID is required');
      return;
    }
    // api call - change order status onhold to open and open to processing
    const { data } = await updateOrder({
      variables: {
        input: {
          id: id,
          orderStatus: status,
        },
      },
    });

    // handle response
    if (!data.updateOrder.success) toast.error(data?.updateOrder?.message);
    else {
      toast.success('Status Updated Successfully');
      // refetch order details
      refetchOrderDetails();
    }
  };
  const handleDeleteOrder = async () => {
    try {
      const { data } = await deleteOrder({
        variables: {
          deleteOrderId: orderId,
        },
      });
      if (data?.deleteOrder?.success) {
        toast.success(data?.deleteOrder?.message);
        window.location.href = '/app/orders';
      } else {
        toast.error(data?.deleteOrder?.message);
      }
    } catch (err: any) {
      console.log(err.message);
    }
  };
  // function to handle generate B2B QR
  const handleGenerateQR = async (id: string) => {
    if (!id) {
      toast.error('Order ID is required');
      return;
    }
    const toastId = toast.loading('Generating QR');
    try {
      // api call - generate b2b QR
      const { data } = await generateBuyerQRAction({
        variables: {
          poId: id,
        },
      });
      // handle response
      if (data?.generateQRDataBuyer?.success) {
        toast.success(data?.generateQRDataBuyer?.message);
        setGenerateData(data?.generateQRDataBuyer?.data);
        // refetch order details
        refetchOrderDetails();
        setTimeout(() => {
          setShowQrModal(true);
        }, 2000);
        toast.dismiss(toastId);
      } else {
        toast.error(data?.generateQRDataBuyer?.message);
        toast.dismiss(toastId);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      toast.dismiss(toastId);
    }
  };
  // Called Socket connection and update api data based on different events listener
  useEffect(() => {
    if (PoType === 'Secondary') {
      const cleanup = initializeSocketListeners(socket, 'Detail', setOrder);

      // Cleanup listeners on unmount or socket change
      return cleanup;
    }
    // Initialize socket listeners
  }, [socket]);
  return (
    <Spinner show={loading}>
      <div className="container mt-4 mb-4 bg-white">
        {PoType !== 'Secondary' && (
          <PrimaryOrderDetailsSection
            PoType={PoType}
            order={order}
            router={router}
            SetOpenModel={SetOpenModel}
            handleReadyForPickUpBuyer={handleReadyForPickUpBuyer}
            handleOnholdStatus={handleOnholdStatus}
            orderId={orderId.toString()}
            setOpenQRModal={setOpenQRModal}
            handleGenerateQR={handleGenerateQR}
            handleGenerateLabel={handleGenerateLabel}
            handleViewCardClick={handleViewCardClick}
            getOrderStatus={getOrderStatus}
            convertPrice={convertPrice}
          />
        )}

        {PoType === 'Secondary' && (
          <SecondaryOrderDetailsSection
            order={order}
            userId={userId}
            orderId={orderId.toString()}
            router={router}
            setAcceptOpen={setAcceptOpen}
            handleViewCardClick={handleViewCardClick}
          />
        )}


        {openModal && (
          <AddReview
            productId={order?.item?.id}
            openModal={openModal}
            SetOpenModel={SetOpenModel}
            OrderID={order?.id}
            PoType={PoType}
            revieweeId={
              PoType === 'Seller'
                ? order?.seller?.id || order?.sellerId
                : PoType === 'Ppd'
                ? order?.ppd?.id || order?.ppdId
                : PoType === 'Transx'
                ? order?.transx?.id || order?.transxId
                : ''
            }
          />
        )}
        {openQRModal && (
          <QRCodeModal
            onClose={() => setOpenQRModal(false)}
            setshowNftReceivedCard={setshowNftReceivedCard}
            handleClick={handleClick}
            setFlyDown={setFlyDown}
          />
        )}
        {showNft && (
          <NftCardPreview
            order={PoType === 'Secondary' ? order?.poDetails : order}
            PoType={PoType}
            onClose={() => setShowNft(false)}
            handleQRClick={(e: any) => {
              e.preventDefault();
              e.stopPropagation();
              setShowOrderDetailsModal(true);
            }}
          />
        )}
        {showNftReceivedCard && (
          <NftReceivedCard
            flipped={flipped}
            setFlipped={setFlipped}
            vanished={vanished}
            setVanished={setVanished}
            initial={initial}
            setInitial={setInitial}
            handleClick={handleClick}
            refetchData={() => {
              refetchOrderDetails();
            }}
            order={order}
            id={order?.id}
            name={
              PoType === 'Seller'
                ? order?.seller?.businessName
                : PoType === 'Ppd'
                  ? order?.ppd?.businessName
                  : PoType === 'Transx'
                    ? order?.transx?.businessName
                    : ''
            }
            setshowNftReceivedCard={setshowNftReceivedCard}
            isfly={isflyDown}
          />
        )}

        {/* popup shows on click QR of card preview */}
        {showOrderDetailsModal && (
          <OrderDetailModal
            orderDetails={PoType === 'Secondary' ? order?.poDetails : order}
            onClose={() => setShowOrderDetailsModal(false)}
            PoType={PoType}
            transXOrderType={order?.transXOrderType}
          />
        )}
        {acceptOpen && (
          <ConfirmationModal
            title="Delete Order"
            subtitle={'Are you sure you want to delete this order?'}
            btnName1="Yes"
            btnName2="No"
            onClose={() => setAcceptOpen(false)}
            loading={loading}
            successHandler={() => {
              handleDeleteOrder();
            }}
          />
        )}

        {/* show QR */}
        {showQrModal && (
          <ViewQRModal
            onClose={() => setShowQrModal(false)}
            generateData={generateData}
          />
        )}
      </div>
    </Spinner>
  );
}
