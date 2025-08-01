'use client';
import { useMutation, useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import LoginDeletionBanner from 'apps/buyer/components/modal/gdpr/LoginDeletionBanner';
import {
  GDPR_REACTIVATE_USER,
  GDPR_REQUEST_DETAIL,
} from 'apps/buyer/graphql/queries/gdpr';
import moment from 'moment';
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

  const [CancelGDPRDeleteRequest] = useMutation(GDPR_REACTIVATE_USER, {
    context: { clientName: 'gdpr' },
  });
  const { data, loading } = useQuery(GDPR_REQUEST_DETAIL, {
    variables: {
      userId: buyerId,
    },
    context: { clientName: 'gdpr' }, // Set the endpoint context
  });
  const GdprDetail = data?.gdprRequests?.data;
const FinalDate = moment(Number(GdprDetail?.createdAt)).isValid()
  ? moment(Number(GdprDetail?.createdAt)).add(14, 'days').format('D MMMM YYYY HH:mm')
  : moment().add(14, 'days').format('D MMMM YYYY HH:mm');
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
        <Spinner show={loading}>
          <LoginDeletionBanner
            deletionDate={FinalDate}
            onReactivate={() => handleReactivationAction()}
          />
        </Spinner>
      </div>
    </>
  );
};
export default AccountReactivation;
