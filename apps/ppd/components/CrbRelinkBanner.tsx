'use client';
// CRB re-link campaign banner. Shows only when the user still has a legacy
// Plaid-linked bank and no VERIFIED CRB account (getMigrationStatus.requiresRelink),
// prompting them to add + verify a US bank on the new rail. Renders nothing otherwise.
import { useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_MIGRATION_STATUS } from '../graphql/queries';
import CrbBankModal from './modal/CrbBankModal';

interface CrbRelinkBannerProps {
  userType?: string;
  requestFrom?: string;
}

const CrbRelinkBanner = ({
  userType = 'PPD',
  requestFrom,
}: CrbRelinkBannerProps) => {
  const [open, setOpen] = useState(false);
  const { data, refetch } = useQuery(GET_MIGRATION_STATUS, {
    variables: { userType, ...(requestFrom ? { requestFrom } : {}) },
    context: { clientName: 'plaid' },
    fetchPolicy: 'cache-and-network',
  });

  const status = data?.getMigrationStatus?.data;
  if (!status?.requiresRelink) return null;

  return (
    <>
      <div
        className="alert alert-warning d-flex flex-wrap justify-content-between align-items-center gap-2"
        role="alert"
      >
        <div>
          <strong>Action needed:</strong> We&apos;ve upgraded our payments.
          Re-add and verify your US bank account to keep paying and receiving
          payouts.
        </div>
        <button
          type="button"
          className="btn-custom"
          onClick={() => setOpen(true)}
        >
          Add &amp; verify bank
        </button>
      </div>
      {open && (
        <CrbBankModal
          userType={userType}
          requestFrom={requestFrom}
          onChanged={refetch}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
};

export default CrbRelinkBanner;
