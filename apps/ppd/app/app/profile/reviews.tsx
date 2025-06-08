'use client';
import { GET_REVIE_LIST } from 'apps/ppd/graphql/queries';
import Star from '../../../components/star/star';
import moment from 'moment';
import ReactCountryFlag from 'react-country-flag';
import { useQuery } from '@apollo/client';

type ReviewsProps = {
  averageRating?: number;
};

const Reviews = ({ averageRating }: ReviewsProps) => {
  const { data } = useQuery(GET_REVIE_LIST, {
    variables: {
      skip: '0',
      limit: '100',
    },
  });
  const ReviewList = data?.getReviewsList?.data;
  console.log('reviewList', ReviewList);
  return (
    <>
      <span className="d-flex align-items-center my-3 ps-4 border-bottom pb-3">
        <span>Average Rating</span>
        <span className="star ps-4">
          <Star rating={averageRating || 0} maxRating={5} />
        </span>
      </span>
      {ReviewList?.length === 0 ? (
        <>
          <div className="fs-6 p-15 text-center">No Reviews Found !</div>
        </>
      ) : (
        <>
          {ReviewList?.map((item: any) => (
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
                    <h6 className="mb-1">{item?.buyerName}</h6>
                    {/* <span className="ms-3">
                    <ReactCountryFlag
                      countryCode={item?.buyer?.address?.country}
                      svg
                    />
                  </span> */}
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
                          href={`/app/order-history/${item?.orderId}?poType=Main`}
                        >
                          {item?.orderId}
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
                  <p className="text-break">{item?.comment}</p>
                  <div className="d-flex">
                    {item?.media?.map((item1: any, index: any) => (
                      <div
                        key={index}
                        className="d-flex align-items-center ms-2 cursor-pointer"
                      >
                        <img
                          //   src={item1?.url}
                          src={item1?.url}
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
      )}
    </>
  );
};

export default Reviews;
