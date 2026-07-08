'use client';
// CRB-native bank onboarding entry (replaces the legacy Plaid Link flow).
// Thin wrapper around the reusable CrbBankModal: register bank details ->
// micro-deposits -> confirm -> VERIFIED. userType = 'PPD'.
import React from 'react';
import CrbBankModal from '../../../components/modal/CrbBankModal';

const BankDetails = ({ onClose, onChanged }: any) => {
  return (
    <CrbBankModal userType="PPD" onChanged={onChanged} onClose={onClose} />
  );
};

export default BankDetails;
