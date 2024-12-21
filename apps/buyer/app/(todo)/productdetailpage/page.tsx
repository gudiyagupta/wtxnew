'use client';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { NFTCard } from 'apps/buyer/components/nft-card/NftCard';
import { useCountdownTimer } from 'apps/buyer/hooks/useCountdownTimer';
import PlaceBidModal from 'apps/buyer/components/modal/PlaceBidModal';
import ConfirmationModal from 'apps/buyer/components/modal/confirmation-modal';
import AlertModal from 'apps/buyer/components/modal/AlertModal';
import RejectInvitedRfq from 'apps/buyer/components/modal/success-modal';
import { SECONDARY_PRODUCT_DETAIL } from 'apps/buyer/graphql/queries';
import { useQuery } from '@apollo/client';

const endTime = new Date();
endTime.setHours(endTime.getHours() + 2);

export default function ProductDetailsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('product-details');

  const { hours, minutes, seconds } = useCountdownTimer(endTime);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [open, setOpen] = useState(false);

  const searchParams = useSearchParams();
  const id: any = searchParams.get('id');
  const isAuction: any = searchParams.get('isAuction') === 'true';
  console.log('isauction', isAuction);
  const { data, loading } = useQuery(
    SECONDARY_PRODUCT_DETAIL,
    {
      variables: {
        secondaryProductDetailsId: id,
      },
    }
  );
const SecondaryProductDetail=data?.secondaryProductDetails?.data
  const handleSuccess = (bidAmount: string) => {
    setIsModalOpen(false);
    setOpen(true);
  };

  return (
    <div className="container py-4">
      {/* Back Button */}
      <div className="col-lg-8 col-md-6 col-12 py-4 d-flex align-items-center">
        <img
          src="/data/backButton.png"
          alt="back"
          className="back-button1 cursor-pointer"
          onClick={() => router.back()}
        />
        <h2 className="m-0 p-0 ms-2">Back</h2>
      </div>

      {/* Content Row */}
      <div className="d-flex flex-row justify-content-between">
        {/* Left Side: NFT Card */}
        <div className="col-md-6 border p-4">
          <h3>Chocolate Chips</h3>
          <div className="d-flex flex-row justify-content-between">
            <div>
              <NFTCard size="small" />
            </div>
            <div>
              <NFTCard size="large" />
            </div>
          </div>
        </div>

        {/* Right Side: Product Info */}
        <div className="d-flex justify-content-center align-items-start mt-6">
          {isAuction ? (
            // Auction Product Layout
            <div
              className="p-6 card rounded shadow-sm d-flex flex-column gap-4"
              style={{ width: '350px' }}
            >
              <h5>Chocolate Chip NFT Card</h5>
              <h5>QTY: 100KG</h5>
              <div className="border-top border-bottom border-secondary py-3">
                <h6 className="mb-2">
                  Highest Bid: <span className="fw-bold">$30.00</span>
                </h6>
                <h6 className=" mb-0">
                  Auction end date: <span>12/5/2024</span>
                </h6>
              </div>
              <button
                onClick={() => setIsModalOpen(true)}
                className="btn btn-primary mt-3"
              >
                Place your Bid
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
              <h5>Chocolate Chip NFT Card</h5>
              <h5>QTY: 100KG</h5>
              <h5 className="border-top border-bottom border-secondary py-3">
                Price: $30.00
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
            className={`nav-link ${activeTab === 'buyer-info' ? 'active' : ''}`}
            onClick={() => setActiveTab('buyer-info')}
          >
            Buyer Info
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'reviews' ? 'active' : ''}`}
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
                <tr>
                  <td>HSN Code</td>
                  <td>252426272829</td>
                </tr>
                <tr>
                  <td>Category</td>
                  <td>Vegetables</td>
                </tr>
                <tr>
                  <td>Sub Category</td>
                  <td>Organic Fruits</td>
                </tr>
                <tr>
                  <td>Manufactured Date</td>
                  <td>2024-11-27</td>
                </tr>
                <tr>
                  <td>Expiry Date</td>
                  <td>2025-01-01</td>
                </tr>
                <tr>
                  <td>SKU</td>
                  <td>N/A</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Buyer Info Tab */}
        {activeTab === 'buyer-info' && (
          <div className="tab-pane fade show active">
            <p>Buyer information will be displayed here.</p>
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
          currentBid="60.00"
          auctionEndDate="12/5/2024, 10:10:10"
        />
      )}
      {open && (
        <RejectInvitedRfq
          title={
            isAuction
              ? 'Congratulation! your bid has been placed successfully!'
              : 'Congratulation! your payment has been initiated successfully!'
          }
          btnName="Close"
          successHandler={() => {
            setOpen(false);
            router.back();
          }}
        />
      )}
    </div>
  );
}
