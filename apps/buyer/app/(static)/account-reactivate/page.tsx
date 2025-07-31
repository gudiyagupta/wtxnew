"use client"
import { useMutation } from '@apollo/client';
import LoginDeletionBanner from 'apps/buyer/components/modal/gdpr/LoginDeletionBanner';
import { GDPR_REACTIVATE_USER } from 'apps/buyer/graphql/queries/gdpr';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const AccountReactivation: React.FC = () => {
  const [buyerId, setBuyerId] = useState('');
  const getBuyerID = () => {
    const userID = window.localStorage.getItem('userId') || '';

    setBuyerId(userID);
  };
  useEffect(() => {
    getBuyerID();
  }, []);

  const [CancelGDPRDeleteRequest] = useMutation(GDPR_REACTIVATE_USER);
  const handleReactivationAction = async () => {
    try {
      const { data } = await CancelGDPRDeleteRequest({
        variables: {
          input: {
            userId: buyerId,
          },
        },
      });
      if (data?.cancelGDPRDeleteRequest?.success) {
        toast.success(data.cancelGDPRDeleteRequest.message);
      } else {
        toast.error(data?.cancelGDPRDeleteRequest?.message);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Something went wrong');
    }
  };
  return (
    <>
      <div className="mt-100 mb-10">
        <LoginDeletionBanner
          deletionDate="August 1, 2025"
          onReactivate={() => handleReactivationAction()}
        />
      </div>
    </>
  );
};
export default AccountReactivation;
