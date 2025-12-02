import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useMutation } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { CHANGE_REQUEST } from '../../graphql/mutation';
import { trackMixpanelEvent } from '../../utils/mixPanel';
import { BUYER_RFQ_SELLER_ONGOING_CHANGE_REQUEST } from '../../constants/mix_panel_constant';
import styles from './change-request-section.module.css';

interface ChangeRequestSectionProps {
  quoteId: string;
  quoteData?: any;
  type?: string;
  onCancel?: () => void;
  onSuccess?: () => void;
}

const ChangeRequestSection: React.FC<ChangeRequestSectionProps> = ({
  quoteId,
  quoteData,
  type,
  onCancel,
  onSuccess,
}) => {
  const [changeRequest] = useMutation(CHANGE_REQUEST);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [changeReason, setChangeReason] = useState('');

  const handleSubmit = async () => {
    if (!changeReason.trim()) {
      toast.error('Please enter a message');
      return;
    }

    try {
      setLoading(true);
      const { data } = await changeRequest({
        variables: {
          input: {
            message: changeReason,
            quoteId: quoteId,
          },
        },
      });

      if (!data?.requestChange?.success) {
        toast.error(data?.requestChange?.message);
      } else {
        toast.success('RFQ change request submitted successfully');
        setChangeReason('');
        
        // Track event
        trackMixpanelEvent(BUYER_RFQ_SELLER_ONGOING_CHANGE_REQUEST, {
          quoteId: quoteId,
          rfqType: 'open',
        });

        // Handle navigation based on type
        if (type === 'PPDRequest') {
          if (quoteData?.ppdId) {
            localStorage.setItem(
              'mDetails',
              JSON.stringify({
                ppdId: quoteData?.ppdId,
                name: quoteData?.ppdName,
                image: quoteData?.image,
              })
            );
            router.push('/app/message');
          }
        } else if (type === 'GOXRequest') {
          if (quoteData?.id) {
            localStorage.setItem(
              'mDetails',
              JSON.stringify({
                transxId: quoteData?.id,
                name: quoteData?.fullName,
                image: quoteData?.image,
              })
            );
            router.push('/app/message');
          }
        } else {
          if (quoteData?.sellerId) {
            localStorage.setItem(
              'mDetails',
              JSON.stringify({
                sellerId: quoteData?.sellerId,
                name: quoteData?.sellerName,
                image: quoteData?.sellerImage?.image,
              })
            );
            router.push('/app/message');
          }
        }

        if (onSuccess) {
          onSuccess();
        }
      }

      setLoading(false);
    } catch (err: any) {
      toast.error(err.message);
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setChangeReason('');
    if (onCancel) {
      onCancel();
    }
  };

  return (
    <div className={styles.changeRequestSection}>
      <div className={styles.header}>
        <h2 className={styles.title}>Change Request</h2>
        <div className={styles.headerButtons}>
          <button
            className={styles.cancelButton}
            onClick={handleCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className={styles.submitButton}
            onClick={handleSubmit}
            disabled={loading || !changeReason.trim()}
          >
            {loading ? (
              <>
                <span className={styles.spinner}></span>
                <span>Submitting...</span>
              </>
            ) : (
              'Submit'
            )}
          </button>
        </div>
      </div>
      
      <div className={styles.divider}></div>
      <div className={styles.content}>
        <textarea
          value={changeReason}
          onChange={(e) => setChangeReason(e.target.value)}
          className={styles.textarea}
          placeholder="Add any additional details or comments here"
          rows={8}
        />
      </div>
    </div>
  );
};

export default ChangeRequestSection;

