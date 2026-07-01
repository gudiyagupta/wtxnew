import CloseIcon from '../../../assets/Close.png';
import { formatDate, getProductAttribute } from 'apps/ppd/utils';
import { formatUnit } from '@wtx/helper';
import useOrder from './useOrder';
// css
import './index.css';

const OrderDetailModal = (props: any) => {
  const { orderDetails, onClose } = props;
  const { OrderValueCard } = useOrder();
  return (
    <div>
      <div>
        <div
          className="modal show d-block"
          style={{ background: ' #00000080' }}
          id="exampleModalCenter"
          role="dialog"
          aria-labelledby="exampleModalCenterTitle"
          aria-hidden="true"
        >
          <div
            className="modal-dialog modal-dialog-centered order_details_modal"
            role="document"
          >
            <div className="modal-content position-relative order_details_modal_height opacity-90">
              <div className="d-flex justify-content-end p-2">
                <img
                  src={CloseIcon.src}
                  alt="close"
                  className="cursor-pointer"
                  onClick={onClose}
                />
              </div>
              <div className="modal-body pt-0 overflow-auto">
                {/* Product Details */}
                <div className="py-1">
                  <div className="nft-subtitle text-black">Product Details</div>
                  {OrderValueCard('Product Name', orderDetails?.item?.name)}

                  {OrderValueCard(
                    'Quantity',
                    `${orderDetails?.item?.quantity} ${formatUnit(orderDetails?.item?.unit)}`
                  )}

                  {orderDetails?.productData?.attributes && (
                    <>
                      {Object?.entries(
                        orderDetails?.productData?.attributes
                      ).map(
                        ([key, value]: [string, any | null]) =>
                          value !== null &&
                          value !== '' &&
                          OrderValueCard(getProductAttribute(key), value)
                      )}
                    </>
                  )}
                </div>

                {/* Order Details */}
                <div className="py-1">
                  <div className="nft-subtitle text-black">Order Details</div>
                  {OrderValueCard(
                    'Order ID',
                    orderDetails?.id ? `#${orderDetails?.id}` : ''
                  )}
                  {OrderValueCard(
                    'Order Date',
                    orderDetails?.createdAt
                      ? formatDate(orderDetails?.createdAt)
                      : 'N/A'
                  )}
                  {OrderValueCard(
                    'Order Total',
                    orderDetails?.total
                      ? `$${orderDetails.total.toFixed(2)}`
                      : 'N/A'
                  )}

                  {/* package dimensions */}

                  <>
                    {OrderValueCard(
                      'Box Count',
                      orderDetails?.packageDimensions?.[0].boxCount
                    )}
                    {OrderValueCard(
                      'Width',
                      `${orderDetails?.packageDimensions?.[0]?.width} ${orderDetails?.packageDimensions?.[0]?.measurementUnit}`
                    )}
                    {OrderValueCard(
                      'Height',
                      `${orderDetails?.packageDimensions?.[0]?.height} ${orderDetails?.packageDimensions?.[0]?.measurementUnit}`
                    )}
                    {OrderValueCard(
                      'Length',
                      `${orderDetails?.packageDimensions?.[0]?.length} ${orderDetails?.packageDimensions?.[0]?.measurementUnit}`
                    )}
                    {OrderValueCard(
                      'Weight',
                      `${orderDetails?.packageDimensions?.[0]?.weight} ${orderDetails?.packageDimensions?.[0]?.unit}`
                    )}
                  </>
                </div>
                {/* additonal product */}
                <div className="py-1">
                  {orderDetails?.additionalRequiredProduct?.length > 0 && (
                    <div className="nft-subtitle text-black">
                      Raw Material Required
                    </div>
                  )}

                  {orderDetails?.additionalRequiredProduct?.length > 0 && (
                    <>
                      {orderDetails?.additionalRequiredProduct?.map(
                        (item: any) => {
                          return (
                            <>
                              {OrderValueCard(
                                item?.name,
                                `${item?.quantity} ${formatUnit(item?.unit)}`
                              )}
                            </>
                          );
                        }
                      )}
                    </>
                  )}
                </div>

                {/* Buyer Details */}
                <div className="py-1">
                  <div className="nft-subtitle text-black">Buyer Details</div>
                  {OrderValueCard('Name', orderDetails?.buyer?.fullName)}
                  {OrderValueCard('Email', orderDetails?.buyer?.email)}
                  {OrderValueCard('Phone', orderDetails?.buyer?.phone)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailModal;
