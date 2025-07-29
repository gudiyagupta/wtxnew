import LoginDeletionBanner from 'apps/buyer/components/modal/gdpr/LoginDeletionBanner';
import React from 'react';

const AccountReactivation: React.FC = () => {
  return (
    <>
      <div className="mt-100 mb-10">
        <LoginDeletionBanner
          deletionDate="August 1, 2025"
          onReactivate={() => console.log('activated')}
        />
      </div>
    </>
  );
};
export default AccountReactivation;
