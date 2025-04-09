'use client';
import Star from 'apps/ppd/components/star/star';
import moment from 'moment';
import ReactCountryFlag from 'react-country-flag';

const dummyReviews = [
  {
    buyerId: 'user1',
    buyer: {
      fullName: 'John Doe',
      image: '',
      address: {
        country: 'US',
      },
    },
    rating: 4,
    comment: 'Great product! Really satisfied with the purchase.',
    createdAt: '2025-03-01',
    poId: '1203',
    media: [
      {
        url: 'https://via.placeholder.com/50',
      },
    ],
  },
  {
    buyerId: 'user2',
    buyer: {
      fullName: 'Alice Smith',
      image: '',
      address: {
        country: 'GB',
      },
    },
    rating: 5,
    comment: 'Absolutely loved it. Will buy again!',
    createdAt: '2025-03-15',
    poId: '1203',
    media: [],
  },
  {
    buyerId: 'user3',
    buyer: {
      fullName: 'Carlos Mendoza',
      image: '',
      address: {
        country: 'MX',
      },
    },
    rating: 3,
    comment: 'It was okay. Not bad but could be better.',
    createdAt: '2025-03-20',
    poId: '1203',
    media: [
      {
        url: 'https://via.placeholder.com/50',
      },
      {
        url: 'https://via.placeholder.com/50',
      },
    ],
  },
];

const Reviews = () => {
  return (
    <>
      {dummyReviews.map((item) => (
        <div className="mb-8 p-3" key={item?.buyerId}>
          <div className="d-flex">
            <img
              src={
                item?.buyer?.image ||
                'https://wtx-cdn.s3.amazonaws.com/img/profile.png'
              }
              className="rounded-circle avatar-lg"
              alt="buyer avatar"
            />
            <div className="ms-5 mt-2">
              <div className="d-flex">
                <h6 className="mb-1">{item?.buyer?.fullName}</h6>
                <span className="ms-3">
                  <ReactCountryFlag
                    countryCode={item?.buyer?.address?.country}
                    svg
                  />
                </span>
              </div>
              <p className="small">
                <span className="text-muted">
                  {moment(item?.createdAt).format('LL')}
                </span>
              </p>
              <div className="mt-2">
                <p>
                  PO ID :
                  <span>
                    <a
                    
                      href={`/app/order-history/${item?.poId}?ppd-poID=${item?.poId}`}
                    >
                      {item?.poId}
                    </a>
                  </span>
                </p>
              </div>
              <div className="mb-2">
                <div className="star-rating">
                  <span className="star">
                    <Star rating={item?.rating} maxRating={5} />
                  </span>
                </div>
              </div>
              <p>{item?.comment}</p>
              <div className="d-flex">
                {[1, 2]?.map((item1, index) => (
                  <div
                    key={index}
                    className="d-flex align-items-center ms-2 cursor-pointer"
                  >
                    <img
                      //   src={item1?.url}
                      src="/data/Mango.png"
                      width={50}
                      height={50}
                      alt="media"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ))}
    </>
  );
};

export default Reviews;
