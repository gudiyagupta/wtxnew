import React from 'react';

import RightSidebarModal from './RightSidebarModal';
import OtpPage from './otp';

const DetailsModal = ({
  backButton,
  successHandler,
  title,
  email,
  onClose,
}: any) => {
  return (
    <RightSidebarModal
      open
      onClose={onClose}
      title={title || 'Validate OTP'}
      description="Enter the verification code sent to your email to continue."
    >
      <OtpPage
        title="Validate OTP"
        backButton={backButton}
        email={email}
        successHandler={successHandler}
        type="custom"
      />
    </RightSidebarModal>
  );
};

export default DetailsModal;
