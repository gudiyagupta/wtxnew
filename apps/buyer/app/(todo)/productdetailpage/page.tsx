'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { NFTCard } from 'apps/buyer/components/nft-card/NftCard';
import { useCountdownTimer } from 'apps/buyer/hooks/useCountdownTimer';
import PlaceBidModal from 'apps/buyer/components/modal/PlaceBidModal';
import RejectInvitedRfq from 'apps/buyer/components/modal/success-modal';
import { SECONDARY_PRODUCT_DETAIL } from 'apps/buyer/graphql/queries';
import { useQuery } from '@apollo/client';
import Loader from 'apps/buyer/components/Loader';

const endTime = new Date();
endTime.setHours(endTime.getHours() + 2);

export default function ProductDetailsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState('product-details');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const id: any = searchParams.get('id');

  const { data, loading } = useQuery(SECONDARY_PRODUCT_DETAIL, {
    variables: {
      secondaryProductDetailsId: id,
    },
  });
  const SecondaryProductDetail = data?.secondaryProductDetails?.data;
  const { hours, minutes, seconds } = useCountdownTimer(endTime, 'AUCTION');
  const handleSuccess = (bidAmount: string) => {
    setIsModalOpen(false);
    setOpen(true);
  };

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className="container py-4">
          {/* Back Button */}
          <div className="col-lg-8 col-md-6 col-12 py-4 d-flex align-items-center">
            <img
              src="/data/backButton.png"
              alt="back"
              height="15px"
              width="15px"
              className=" cursor-pointer"
              onClick={() => router.back()}
            />
            <h5 className="m-0 p-0 ms-2">Back</h5>
          </div>

          {/* Content Row */}
          <div className="d-flex flex-row justify-content-between">
            {/* Left Side: NFT Card */}
            <div className="col-md-6 border p-4">
              <h3>Chocolate Chips</h3>
              <div className="d-flex flex-row justify-content-between">
                <div>
                  <NFTCard
                    size="small"
                    id={id}
                    name={SecondaryProductDetail?.productName}
                    quantity={SecondaryProductDetail?.poDetails?.item?.quantity}
                    unit={SecondaryProductDetail?.poDetails?.item?.unit}
                  />
                </div>
                <div>
                  <NFTCard
                    size="large"
                    id={id}
                    name={SecondaryProductDetail?.productName}
                    quantity={SecondaryProductDetail?.poDetails?.item?.quantity}
                    unit={SecondaryProductDetail?.poDetails?.item?.unit}
                  />
                </div>
              </div>
            </div>

            {/* Right Side: Product Info */}
            <div className="d-flex justify-content-center align-items-start mt-6">
              {SecondaryProductDetail?.orderType === 'AUCTION' ? (
                // Auction Product Layout
                <div
                  className="p-6 card rounded shadow-sm d-flex flex-column gap-4"
                  style={{ width: '350px' }}
                >
                  <h5>{SecondaryProductDetail?.productName || 'N/A'}</h5>
                  <h5>
                    QTY: {SecondaryProductDetail?.poDetails?.item?.quantity}{' '}
                    {SecondaryProductDetail?.poDetails?.item?.unit}
                  </h5>
                  <div className="border-top border-bottom border-secondary py-3">
                    <h6 className="mb-2">
                      Highest Bid:{' '}
                      <span className="fw-bold">
                        $
                        {SecondaryProductDetail?.auctionDetails?.startingBid ||
                          'N/A'}
                      </span>
                    </h6>
                    <h6 className=" mb-0">
                      Auction end date:{' '}
                      <span>
                        {SecondaryProductDetail?.auctionDetails?.endTime ||
                          'N/A'}
                      </span>
                    </h6>
                  </div>
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="btn btn-primary mt-3"
                  >
                    Place Your Bid
                  </button>
                  <span className="badge-2 mx-auto border py-2 px-4 border-primary">
                    Ending in {hours}:{minutes}:{seconds}
                  </span>
                </div>
              ) : (
                // Standard Product Layout
                <div
                  className="p-6 card rounded shadow-sm d-flex flex-column gap-4"
                  style={{ width: '350px' }}
                >
                  <h5>{SecondaryProductDetail?.productName || 'N/A'}</h5>
                  <h5>
                    QTY: {SecondaryProductDetail?.poDetails?.item?.quantity}{' '}
                    {SecondaryProductDetail?.poDetails?.item?.unit}
                  </h5>
                  <h5 className="border-top border-bottom border-secondary py-3">
                    Price: $
                    {SecondaryProductDetail?.fixedPriceDetails?.price || 'N/A'}
                  </h5>
                  <button
                    onClick={() => setOpen(true)}
                    className="btn btn-primary mt-3"
                  >
                    Buy Now
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Tabs Section */}
          <ul className="nav nav-tabs mt-4" role="tablist">
            <li className="nav-item">
              <button
                className={`nav-link ${
                  activeTab === 'product-details' ? 'active' : ''
                }`}
                onClick={() => setActiveTab('product-details')}
              >
                Product Details
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${
                  activeTab === 'buyer-info' ? 'active' : ''
                }`}
                onClick={() => setActiveTab('buyer-info')}
              >
                Buyer Info
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${
                  activeTab === 'reviews' ? 'active' : ''
                }`}
                onClick={() => setActiveTab('reviews')}
              >
                Reviews
              </button>
            </li>
          </ul>

          <div className="tab-content mt-3">
            {/* Product Details Tab */}
            {activeTab === 'product-details' && (
              <div className="tab-pane fade show active">
                <h6>Product Details</h6>
                <table className="table">
                  <tbody>
                    {SecondaryProductDetail?.poDetails?.item?.HSNCode && (
                      <tr>
                        <td>HSN Code</td>
                        <td>
                          {SecondaryProductDetail?.poDetails?.item?.HSNCode ||
                            'N/A'}
                        </td>
                      </tr>
                    )}
                    {SecondaryProductDetail?.poDetails?.item?.categoryName && (
                      <tr>
                        <td>Category</td>
                        <td>
                          {SecondaryProductDetail?.poDetails?.item
                            ?.categoryName || 'N/A'}
                        </td>
                      </tr>
                    )}
                    {SecondaryProductDetail?.poDetails?.item
                      ?.subCategoryName && (
                      <tr>
                        <td>Sub Category</td>
                        <td>
                          {SecondaryProductDetail?.poDetails?.item
                            ?.subCategoryName || 'N/A'}
                        </td>
                      </tr>
                    )}
                    <tr>
                      <td>Shell Life</td>
                      <td>{SecondaryProductDetail?.shelfLife || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td>Variety</td>
                      <td>{SecondaryProductDetail?.variety || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td>Unit</td>
                      <td>{SecondaryProductDetail?.unit || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td>productType</td>
                      <td>{SecondaryProductDetail?.productType || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td>SKU</td>
                      <td>{SecondaryProductDetail?.sku || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td>Brand</td>
                      <td>{SecondaryProductDetail?.brand || 'N/A'}</td>
                    </tr>
                  </tbody>
                </table>
                <h6 className="mt-2">{SecondaryProductDetail?.description}</h6>
              </div>
            )}

            {/* Buyer Info Tab */}
            {activeTab === 'buyer-info' && (
              <div className="tab-pane fade show active">
                <table className="table">
                  <tbody>
                    <tr>
                      <td>Name</td>
                      <td>
                        {SecondaryProductDetail?.poDetails?.buyer?.fullName ||
                          'N/A'}
                      </td>
                    </tr>
                    <tr>
                      <td>Email</td>
                      <td>
                        {SecondaryProductDetail?.poDetails?.buyer?.email ||
                          'N/A'}
                      </td>
                    </tr>
                    <tr>
                      <td>Phone</td>
                      <td>
                        {SecondaryProductDetail?.poDetails?.buyer?.phone ||
                          'N/A'}
                      </td>
                    </tr>
                    <tr>
                      <td>Address</td>
                      <td>
                        {' '}
                        {SecondaryProductDetail?.poDetails?.buyer?.address
                          ?.addressLine1
                          ? ` ${
                              SecondaryProductDetail?.poDetails?.buyer?.address
                                ?.addressLine1 ?? ''
                            } ${
                              SecondaryProductDetail?.poDetails?.buyer?.address
                                ?.addressLine2 ?? ''
                            }, ${
                              SecondaryProductDetail?.poDetails?.buyer?.address
                                ?.city ?? ''
                            }, ${
                              SecondaryProductDetail?.poDetails?.buyer?.address
                                ?.state ?? ''
                            }, ${
                              SecondaryProductDetail?.poDetails?.buyer?.address
                                ?.zipCode ?? ''
                            }, ${
                              SecondaryProductDetail?.poDetails?.buyer?.address
                                ?.country ?? ''
                            }`
                          : 'N/A'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div className="tab-pane fade show active">
                <p>Reviews will be displayed here.</p>
              </div>
            )}
          </div>
          {isModalOpen && (
            <PlaceBidModal
              successHandler={handleSuccess}
              handleClose={() => setIsModalOpen(false)}
              currentBid={SecondaryProductDetail?.auctionDetails?.startingBid}
              auctionEndDate={SecondaryProductDetail?.auctionDetails?.endTime}
            />
          )}
          {open && (
            <RejectInvitedRfq
              title={
                SecondaryProductDetail?.orderType === 'AUCTION'
                  ? 'Congratulations! your bid has been placed successfully!'
                  : 'Congratulations! your payment has been initiated successfully!'
              }
              btnName="Close"
              successHandler={() => {
                setOpen(false);
                router.back();
              }}
            />
          )}
        </div>
      )}
    </>
  );
}
