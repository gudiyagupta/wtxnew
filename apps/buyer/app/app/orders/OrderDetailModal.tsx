import { formatDate, getProductAttribute } from 'apps/buyer/utils/functions';
import CloseIcon from '../../../assets/Close.png';
import useOrder from './useOrder';
// css
import './index.css';
import moment from 'moment';
import newsubOrderData from '../../../data/sub_order_history.json';

const OrderDetailModal = (props: any) => {
  const { orderDetails, onClose, PoType, transXOrderType } = props;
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

                  {(PoType === 'Ppd' || PoType === 'Transx') &&
                    OrderValueCard(
                      'Quantity',
                      `${orderDetails?.item?.quantity} ${orderDetails?.item?.unit}`
                    )}
                  {PoType === 'Seller' &&
                    OrderValueCard('Product Id', orderDetails?.item?.id)}
                  {PoType === 'Seller' &&
                    OrderValueCard('Category', orderDetails?.categoryName)}
                  {PoType === 'Seller' &&
                    OrderValueCard(
                      'Subcategory',
                      orderDetails?.subcategoryName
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

                  {PoType === 'Seller' &&
                    OrderValueCard(
                      'Integrity Tracker Required',
                      `${orderDetails?.integrityTracker ? 'Yes' : 'No'}${
                        orderDetails?.trackerData?.trackerRequired
                          ? ` (No. Of Tracker: ${orderDetails.trackerData.trackerRequired})`
                          : ''
                      }`
                    )}

                  {/* package dimensions */}
                  {PoType == 'Seller' ||
                    (PoType === 'Ppd' && (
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
                    ))}
                </div>
                {/* additonal product */}
                {PoType === 'Ppd' && (
                  <div className="py-1">
                    <div className="nft-subtitle text-black">
                      Raw Material Required
                    </div>

                    {orderDetails?.additionalRequiredProduct?.length > 0 && (
                      <>
                        {orderDetails?.additionalRequiredProduct?.map(
                          (item: any) => {
                            return (
                              <>
                                {OrderValueCard(
                                  item?.name,
                                  `${item?.quantity} ${item?.unit}`
                                )}
                              </>
                            );
                          }
                        )}
                      </>
                    )}
                  </div>
                )}
                {transXOrderType === 'Transx_Main' && (
                  <div className="py-1">
                    <div className="nft-subtitle text-black">Sub Po List</div>

                    <table className="table table-striped table-hover table-bordered">
                      <thead>
                        <tr>
                          <th>Id</th>
                          <th>Po Type</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orderDetails?.subOrders?.length > 0 ? (
                          <>
                            {orderDetails?.subOrders?.map(
                              (item: any, index: any) => {
                                return (
                                  <>
                                    <tr key={index}>
                                      <td className="cursor-pointer">
                                        {item?.id || 'N/A'}
                                      </td>
                                      <td>{item?.poType || 'N/A'}</td>

                                      <td>${item?.total || 'N/A'}</td>
                                    </tr>
                                  </>
                                );
                              }
                            )}
                          </>
                        ) : (
                          <tr>
                            <td colSpan={11}>No order found</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Buyer Details */}
                <div className="py-1">
                  <div className="nft-subtitle text-black">Buyer Details</div>
                  {OrderValueCard('Name', orderDetails?.buyer?.fullName)}
                  {OrderValueCard('Email', orderDetails?.buyer?.email)}
                  {OrderValueCard('Phone', orderDetails?.buyer?.phone)}
                </div>
                {PoType === 'Seller' && (
                  <div className="py-1">
                    <div className="nft-subtitle text-black">
                      Seller Details
                    </div>
                    {OrderValueCard('Name', orderDetails?.seller?.businessName)}
                    {OrderValueCard('Email', orderDetails?.seller?.email)}
                    {OrderValueCard('Phone', orderDetails?.seller?.phone)}
                  </div>
                )}
                {PoType === 'Seller' && (
                  <div className="py-1">
                    <div className="nft-subtitle text-black">Farm Details</div>
                    {OrderValueCard('Name', orderDetails?.farmData?.farmName)}
                    {OrderValueCard(
                      'Address',
                      orderDetails?.farmData?.location?.addressLine1 && (
                        <>
                          {orderDetails?.farmData?.location?.addressLine1 &&
                            orderDetails?.farmData?.location?.addressLine1}
                          {orderDetails?.farmData?.location?.addressLine2 &&
                            `, ${orderDetails?.farmData?.location?.addressLine2}`}
                          {orderDetails?.farmData?.location?.city &&
                            `, ${orderDetails?.farmData?.location?.city}`}
                          {orderDetails?.farmData?.location?.state &&
                            `, ${orderDetails?.farmData?.location?.state}`}
                          {orderDetails?.farmData?.location?.country &&
                            `, ${orderDetails?.farmData?.location?.country}`}
                          {orderDetails?.farmData?.location?.zipCode &&
                            ` - ${orderDetails?.farmData?.location?.zipCode}`}
                        </>
                      )
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailModal;
