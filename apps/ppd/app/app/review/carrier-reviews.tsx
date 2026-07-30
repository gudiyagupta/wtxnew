'use client';
import React from 'react';
import { useRouter } from 'next/navigation';

// Static imports
import RFQCard from '../../../components/cards/review-card';

const CarrierReviews = () => {
  const router = useRouter();
  const data = {
    // image: "https://s3-alpha-sig.figma.com/img/129a/85c6/398ee468032dafaac68fdf5d7ae79f42?Expires=1711929600&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=GQFutkVT7gDbG34HA3oyb2Y5rE2VuV9-0UKzPE95ucJ8LBS3xRdzq4LR~Ye8pwXj-5z2JaeYUCGlk3xbrz-LQUnlY7UtL7cdDxNQ1~oT8Hyd7OcEnymwa1ttOSlPyzFPfry0o0c2HEMJndbx3zMhEpmulJBB2bm9OKI6MtOZXfJ9sI9Z14nMh3sp5jmcs5Ox1Er4eWJ0ptAYU0iRTnim3fsKuwLScde6CUZuo2Q6ow58tCBH1Gi2mI12dWVUBFsuxfJudW3yQ0rn1GR7n5z4hiV3Jq5ARn1TsYPlWUtTo8mgMIhy9qvof3hPg~3LnaTJTBssG4MXEuXOaJ8nE1862w__",
  };
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {[...new Array(10)]?.map((item, index) => (
          <RFQCard
            data={data}
            type="cancel"
            key={index}
            onView={() => router.push('/app/rfq-details/open-rfq')}
          />
        ))}
      </div>
    </div>
  );
};

export default CarrierReviews;
