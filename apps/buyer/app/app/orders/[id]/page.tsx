/* eslint-disable react/no-unescaped-entities */
'use client';
import { useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { GET_ORDER } from '../../../../graphql/queries';
import Link from 'next/link';
import AddReview from '../add-review';
import { useState } from 'react';
import QRCodeModal from 'apps/buyer/components/modal/qr-code-modal';

type Props = {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

export default function Id({ params }: Props) {
  const [openModal, SetOpenModel] = useState<any>(null);
  const [openQRModal, setOpenQRModal] = useState<boolean>(false);
  const router = useRouter();
  const DeliveryStatus: any = Number(params.id);
  console.log('DeliveryStatus', typeof DeliveryStatus);
  const productId = '1';
  const userId = '1';

  const { data } = useQuery(GET_ORDER, {
    variables: {
      getOrderId: DeliveryStatus,
    },
  });

  return (
    <div className="container mt-4 mb-4 bg-white">
      <div className="h-100 pb-10">
        <div className="d-flex justify-content-between detail-top-box2 ms-2 px-3">
          <div
            className="d-flex align-items-center cursor-pointer back-arrow-container mt-3"
            onClick={() => router.back()}
          >
            <i
              className="fa fa-angle-left back-arrow arrow-icon"
              aria-hidden="true"
            ></i>
            <h5 className="back-button m-0">Order Details</h5>
          </div>
          {(DeliveryStatus === 2 ||
            DeliveryStatus === 5 ||
            DeliveryStatus === 4) && (
            <div className="d-flex align-items-center mt-3 gap-3">
              {DeliveryStatus === 5 && (
                <div className="mt-4" onClick={() => SetOpenModel(true)}>
                  <p className="view-link cursor-pointer"> Review Product</p>
                </div>
              )}
              <div className="d-flex align-items-center">
                <div>
                  {' '}
                  <button
                    className="btn-filled width-140px ms-1"
                    onClick={() => {
                      router.push(`/app/orders/track-order`);
                    }}
                  >
                    Track Order
                  </button>
                </div>
                <div>
                  {' '}
                  <button className="btn-filter w-100">Refund Order</button>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="p-2">
          <div className="d-flex align-items-center mb-2 mb-md-0 mt-2">
            <div className="id-title">PO ID: #12342</div>

            <span
              className={`badge ms-2 ${
                DeliveryStatus === 1
                  ? 'status_open'
                  : DeliveryStatus === 5
                  ? 'status_delivered'
                  : DeliveryStatus === 4
                  ? 'status_transnit'
                  : DeliveryStatus === 2
                  ? 'status_pickup'
                  : ''
              }`}
            >
              {DeliveryStatus === 1
                ? 'Open'
                : DeliveryStatus === 2
                ? 'Ready For Logistics'
                : DeliveryStatus === 4
                ? 'In Transnit'
                : DeliveryStatus === 5
                ? 'Delivered'
                : ''}
            </span>
          </div>

          <div className="container max-width-none">
            <div className="row">
              <div className="col-lg-4">
                <div className="w-100">
                  <h2 className="table-title1 mt-n-15 mt-5 p-0">
                    Seller Details
                  </h2>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-6">
                        <p className="tit-8">Seller Name</p>
                      </div>
                      <div className="col-6">
                        <p className="tit-7">John brooks</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-6">
                        <p className="tit-8">Email ID</p>
                      </div>
                      <div className="col-6">
                        <p className="tit-7">ama@sol.com</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-6">
                        <p className="tit-8">Phone Number</p>
                      </div>
                      <div className="col-6">
                        <p className="tit-7">7999868794</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-4">
                <div className="w-100">
                  <h2 className="table-title1 mt-n-15 mt-5 p-0">
                    Order Details
                  </h2>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-6">
                        <p className="tit-8">PO ID</p>
                      </div>
                      <div className="col-6">
                        <p className="tit-7">#12345</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-6">
                        <p className="tit-8">Order Date</p>
                      </div>
                      <div className="col-6">
                        <p className="tit-7">04-11-2024 </p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-6">
                        <p className="tit-8">Total Amount</p>
                      </div>
                      <div className="col-6">
                        <p className="tit-7">$1000</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-4">
                <div className="w-100">
                  <h2 className="table-title1 mt-n-15 mt-5 p-0">
                    NFT Card Details
                  </h2>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-6">
                        <p className="tit-8">Current Owner</p>
                      </div>
                      <div className="col-6">
                        <p className="tit-7">Buyer</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100 ">
                      <div className="col-6">
                        <p className="tit-8">NFT card</p>
                      </div>
                      <div className="col-6">
                        <p className="link_button view-link nft-card">
                          https://etherscan.iotoken/0xf4
                          ecc1c74d120649f6598c7a217abaffdf76cd4f
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card-body p-0 pb-4">
          <div className="table-responsive">
            <table className="table table-centered text-nowrap table-borderless mb-0 table-with-checkbox table-order-detail">
              <thead>
                <tr>
                  <th className="w-25">
                    <span>Product ID</span>
                  </th>
                  <th>
                    <span>Product</span>
                  </th>
                  <th>
                    <span>Price</span>
                  </th>
                  <th>
                    <span>Quantity</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="cursor-pointer">
                  <td>#21332</td>

                  <td>Fresh Onions</td>
                  <td>$ 100</td>
                  <td>10 Ton</td>
                </tr>
                <tr className="cursor-pointer">
                  <td>#21332</td>

                  <td>Fresh Onions</td>
                  <td>$ 100</td>
                  <td>10 Ton</td>
                </tr>
                <tr className="cursor-pointer">
                  <td>#21332</td>

                  <td>Fresh Onions</td>
                  <td>$ 100</td>
                  <td>10 Ton</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="mt-4 ">
          <div className="d-flex align-items-center gap-9">
            <p className="purchase-title">Seller Purchase Order</p>
            <p>
              {' '}
              <Link href="#" className="view-link">
                Click here to View
              </Link>
            </p>
          </div>
          <div className="d-flex align-items-center gap-10">
            <p className="purchase-title">PPD Purchase Order</p>
            <p>
              {' '}
              <Link href="#" className="view-link">
                Click here to View
              </Link>
            </p>
          </div>
        </div>
        {DeliveryStatus === 4 && (
          <div className="d-flex align-items-center gap-5 mt-2">
            <button
              className="btn-filled w-25 ms-1"
              onClick={() => setOpenQRModal(true)}
            >
              Scan QR to confirm delivery
            </button>

            <button className="btn-filled w-25 ms-1">
              Scan using NFC to confirm delivery
            </button>
          </div>
        )}
      </div>

      {openModal && (
        <AddReview
          productId={productId}
          userId={userId}
          openModal={openModal}
          SetOpenModel={SetOpenModel}
        />
      )}
      {openQRModal && <QRCodeModal onClose={() => setOpenQRModal(false)} />}
    </div>
  );
}
