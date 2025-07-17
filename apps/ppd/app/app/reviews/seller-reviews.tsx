'use client';
import React from 'react';
import { useRouter } from 'next/navigation';

// Static imports
import RFQCard from '../../../components/cards/review-card';

const SellerReviews = () => {
  const router = useRouter();
  const data = {
    // image: "https://s3-alpha-sig.figma.com/img/5434/446e/ff00088f8524bfba308ca961a83bd7c5?Expires=1711929600&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=ghYtYtZ19G~xidIH7ff5Kete-66RrlkdaczGlS70DCr9sOSn-rDlKEEGrb6dJ-rEV3j-mUyld-AuNlrEgHw1ubK4MZvqKPk0~Vk-Gs2VvUohdbDcwCOlW~nUb4xhu1PqX7XHM3nWL~sKI4S1hfjlRvpQXx6-BTdmUcmhQStrv5dsCH-6ektkYAuBtp2LoXpbPd2g37QEs5fZNbEIS6nwwIY2uz8IRqoQGzMnsgN2tTK5xPQw2~gA2bGEISwqvNcjLseSjS6M8dyNY1GVnZhq5ah8TOIm2ljFdOHIu~LbgN5B01kCRGiiWO-5JiVCeMw7~xp9xbORwwBFxbhJ6VlQeQ__",
  };
  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {[...new Array(10)]?.map((item) => (
          <RFQCard
            data={data}
            isSeller={true}
            type="cancel"
            key={item}
            onView={() => router.push('/app/rfq-details/open-rfq')}
          />
        ))}
      </div>
    </div>
  );
};

export default SellerReviews;
