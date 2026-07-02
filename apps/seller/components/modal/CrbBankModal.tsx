'use client';
// CRB-native bank onboarding + verification modal.
// Replaces the Plaid Link widget: register bank details -> micro-deposits ->
// confirm -> VERIFIED. Drives wtx-ms-plaid registerBankAccount /
// confirmMicroDeposits / resendMicroDeposits / listBankAccounts (clientName 'plaid').
import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { useMutation, useQuery } from '@apollo/client';
import toast from 'react-hot-toast';

import ButtonSpinner from '../spinner/ButtonSpinner';
import RightSidebarModal from './RightSidebarModal';
import ConfirmationModal from './confirmation-modal';
import {
  REGISTER_BANK_ACCOUNT,
  CONFIRM_MICRO_DEPOSITS,
  RESEND_MICRO_DEPOSITS,
  DELETE_BANK_ACCOUNT,
  PREPARE_MICRO_DEPOSIT_VERIFICATION_DEV,
} from 'apps/seller/graphql/mutation/plaid';
import { LIST_BANK_ACCOUNTS } from 'apps/seller/graphql/queries/plaid';

interface CrbBankModalProps {
  onClose: () => void;
  userType?: string;
  requestFrom?: string;
  // Called after any change (register/confirm/delete) so the caller can refetch.
  onChanged?: () => void;
  // Pay-screen usage: allow picking a VERIFIED account.
  selectable?: boolean;
  onSelect?: (account: any) => void;
  title?: string;
}

// VerificationStatus -> label + bootstrap-ish badge class.
const STATUS_META: Record<string, { label: string; className: string }> = {
  VERIFIED: { label: 'Verified', className: 'text-success' },
  AWAITING_USER_CONFIRMATION: { label: 'Confirm deposits', className: 'text-warning' },
  MICRO_DEPOSIT_SENT: { label: 'Deposits sent', className: 'text-warning' },
  PENDING_MICRO_DEPOSIT: { label: 'Deposits pending', className: 'text-warning' },
  REJECTED: { label: 'Rejected', className: 'text-danger' },
  LOCKED: { label: 'Locked', className: 'text-danger' },
  EXPIRED: { label: 'Expired', className: 'text-danger' },
};

const CONFIRMABLE = new Set([
  'AWAITING_USER_CONFIRMATION',
  'MICRO_DEPOSIT_SENT',
]);

const registerSchema = Yup.object().shape({
  name: Yup.string().trim().required('Account holder name is required'),
  routingNumber: Yup.string()
    .matches(/^\d{9}$/, 'Routing number must be 9 digits')
    .required('Routing number is required'),
  accountNumber: Yup.string()
    .matches(/^\d{4,17}$/, 'Account number must be 4-17 digits')
    .required('Account number is required'),
  accountType: Yup.string()
    .oneOf(['Checking', 'Savings'], 'Select an account type')
    .required('Account type is required'),
});

const confirmSchema = Yup.object().shape({
  amount1: Yup.number()
    .typeError('Enter the first deposit amount')
    .moreThan(0, 'Must be greater than 0')
    .required('Required'),
  amount2: Yup.number()
    .typeError('Enter the second deposit amount')
    .moreThan(0, 'Must be greater than 0')
    .required('Required'),
});

const toCents = (v: any) => Math.round(Number(v) * 100);

const CrbBankModal = ({
  onClose,
  userType = 'SELLER',
  requestFrom,
  onChanged,
  selectable = false,
  onSelect,
  title = 'Bank Accounts',
}: CrbBankModalProps) => {
  const [step, setStep] = useState<'list' | 'register' | 'confirm'>('list');
  const [activeAccount, setActiveAccount] = useState<any>(null);
  const [pendingDelete, setPendingDelete] = useState<any>(null);
  // DEV/STAGE only: micro-deposit amounts revealed by the (gated) backend. null in prod.
  const [revealed, setRevealed] = useState<{
    amount1: string;
    amount2: string;
  } | null>(null);

  const baseVars = useMemo(
    () => ({ userType, ...(requestFrom ? { requestFrom } : {}) }),
    [userType, requestFrom]
  );
  const ctx = { context: { clientName: 'plaid' } };

  const {
    data: listData,
    loading: listLoading,
    refetch,
  } = useQuery(LIST_BANK_ACCOUNTS, { variables: baseVars, ...ctx });

  const [registerBankAccount, { loading: registering }] = useMutation(
    REGISTER_BANK_ACCOUNT,
    ctx
  );
  const [confirmMicroDeposits, { loading: confirming }] = useMutation(
    CONFIRM_MICRO_DEPOSITS,
    ctx
  );
  const [resendMicroDeposits, { loading: resending }] = useMutation(
    RESEND_MICRO_DEPOSITS,
    ctx
  );
  const [deleteBank, { loading: deleting }] = useMutation(
    DELETE_BANK_ACCOUNT,
    ctx
  );
  const [prepareRevealDev] = useMutation(
    PREPARE_MICRO_DEPOSIT_VERIFICATION_DEV,
    ctx
  );

  const accounts: any[] = listData?.listBankAccounts?.data || [];

  const refresh = () => {
    refetch();
    onChanged?.();
  };

  // DEV/STAGE: ask the backend to reveal this account's micro-deposit amounts and
  // advance it to AWAITING_USER_CONFIRMATION (so it can be verified without waiting
  // for the sandbox ACH webhook). Backend is gated (non-prod + CRB_DEV_TOOLS); in
  // production it returns blocked, we stay silent and the user types amounts manually.
  const tryRevealDev = async (accountId?: string) => {
    setRevealed(null);
    if (!accountId) return;
    try {
      const { data } = await prepareRevealDev({
        variables: { ...baseVars, accountId },
      });
      const r = data?.prepareMicroDepositVerificationDev;
      if (r?.success && Array.isArray(r.amounts) && r.amounts.length >= 2) {
        setRevealed({
          amount1: (Number(r.amounts[0]) / 100).toFixed(2),
          amount2: (Number(r.amounts[1]) / 100).toFixed(2),
        });
        refresh();
      }
    } catch {
      /* dev-only helper; ignore (prod backend blocks this mutation) */
    }
  };

  const handleRegister = async (values: any) => {
    try {
      const { data } = await registerBankAccount({
        variables: {
          ...baseVars,
          input: {
            routingNumber: values.routingNumber,
            accountNumber: values.accountNumber,
            accountType: values.accountType,
            name: values.name.trim(),
          },
        },
      });
      if (data?.registerBankAccount?.success) {
        toast.success(
          data?.registerBankAccount?.message ||
            'Bank added. Two small deposits are on the way.'
        );
        refresh();
        setActiveAccount(data?.registerBankAccount?.data || null);
        setStep('confirm');
        tryRevealDev(data?.registerBankAccount?.data?.accountId);
      } else {
        toast.error(data?.registerBankAccount?.message || 'Could not add bank');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Something went wrong');
    }
  };

  const handleConfirm = async (values: any) => {
    if (!activeAccount?.accountId) return;
    try {
      const { data } = await confirmMicroDeposits({
        variables: {
          ...baseVars,
          accountId: activeAccount.accountId,
          amounts: [toCents(values.amount1), toCents(values.amount2)],
        },
      });
      const status = data?.confirmMicroDeposits?.data?.verificationStatus;
      if (data?.confirmMicroDeposits?.success) {
        toast.success(
          data?.confirmMicroDeposits?.message || 'Bank account verified!'
        );
        refresh();
        setStep('list');
      } else {
        if (status === 'LOCKED') {
          toast.error(
            'Too many incorrect attempts. This account is now locked.'
          );
        } else {
          toast.error(
            data?.confirmMicroDeposits?.message || 'Amounts did not match'
          );
        }
        refresh();
      }
    } catch (err: any) {
      toast.error(err?.message || 'Something went wrong');
    }
  };

  const handleResend = async () => {
    if (!activeAccount?.accountId) return;
    try {
      const { data } = await resendMicroDeposits({
        variables: { ...baseVars, accountId: activeAccount.accountId },
      });
      if (data?.resendMicroDeposits?.success) {
        toast.success(
          data?.resendMicroDeposits?.message || 'New deposits sent.'
        );
        // Resend issues FRESH amounts and resets the account to MICRO_DEPOSIT_SENT;
        // re-reveal to refresh the banner/prefill and re-advance to AWAITING (dev).
        tryRevealDev(activeAccount.accountId);
      } else {
        toast.error(
          data?.resendMicroDeposits?.message || 'Could not resend deposits'
        );
      }
    } catch (err: any) {
      toast.error(err?.message || 'Something went wrong');
    }
  };

  const handleDelete = async () => {
    if (!pendingDelete?.accountId) return;
    try {
      const { data } = await deleteBank({
        variables: { accountId: pendingDelete.accountId, userType },
      });
      if (data?.deleteBankAccount?.success) {
        toast.success('Bank account removed.');
        refresh();
      } else {
        toast.error(data?.deleteBankAccount?.message || 'Could not remove');
      }
    } catch (err: any) {
      toast.error(err?.message);
    }
    setPendingDelete(null);
  };

  const renderList = () => (
    <div className="d-flex flex-column gap-3">
      {listLoading ? (
        <div className="d-flex justify-content-center align-items-center minH300">
          <div className="spinner-border primary" role="status" />
        </div>
      ) : accounts.length === 0 ? (
        <div className="d-flex justify-content-center align-items-center py-5 text-muted">
          <p className="mb-0">No bank accounts yet. Add one to get started.</p>
        </div>
      ) : (
        accounts.map((acc: any) => {
          const meta = STATUS_META[acc.verificationStatus] || {
            label: acc.verificationStatus,
            className: 'text-muted',
          };
          const isVerified = acc.verificationStatus === 'VERIFIED';
          const canConfirm = CONFIRMABLE.has(acc.verificationStatus);
          return (
            <div
              key={acc.accountId}
              className="d-flex align-items-center justify-content-between bank-card px-3 py-3"
              style={{ borderRadius: '12px', border: '1px solid #eee' }}
            >
              <button
                type="button"
                disabled={selectable ? !isVerified : false}
                onClick={() => {
                  if (selectable && isVerified) {
                    onSelect?.(acc);
                    onClose();
                  } else if (!selectable && canConfirm) {
                    setActiveAccount(acc);
                    setStep('confirm');
                    tryRevealDev(acc.accountId);
                  }
                }}
                className="d-flex flex-column align-items-start border-0 bg-transparent text-start p-0 flex-grow-1"
              >
                <p className="tit-3 mb-0">
                  {acc.name} •••• {acc.accountNumberLast4}
                </p>
                <p className={`rfq-title-4 mb-0 ${meta.className}`}>
                  {acc.accountType} · {meta.label}
                </p>
                {!selectable && canConfirm && (
                  <span className="rfq-title-4 mb-0 text-primary">
                    Tap to confirm deposits →
                  </span>
                )}
              </button>
              <button
                type="button"
                aria-label="Remove bank account"
                className="btn btn-link text-danger p-0 ms-2"
                onClick={() => setPendingDelete(acc)}
              >
                Remove
              </button>
            </div>
          );
        })
      )}

      <div className="pt-2">
        <button
          type="button"
          onClick={() => setStep('register')}
          className="btn-internal-submit-button w-100"
        >
          Add New Bank Account
        </button>
      </div>
    </div>
  );

  const renderRegister = () => (
    <Formik
      initialValues={{
        name: '',
        routingNumber: '',
        accountNumber: '',
        accountType: 'Checking',
      }}
      validationSchema={registerSchema}
      onSubmit={handleRegister}
    >
      {({ values, errors, touched, handleChange }) => (
        <Form className="d-flex flex-column gap-3">
          <span>
            Enter your US bank details. We&apos;ll send two small deposits to
            confirm you own the account.
          </span>
          <div>
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">Account Holder Name</span>
              <span className="form-label-required">*</span>
            </label>
            <input
              className="form-control"
              name="name"
              value={values.name}
              onChange={handleChange}
            />
            {errors.name && touched.name && (
              <div className="text-danger mt-1">{errors.name as string}</div>
            )}
          </div>
          <div>
            <label className="form-label-custom" htmlFor="routingNumber">
              <span className="form-label-custom">Routing Number</span>
              <span className="form-label-required">*</span>
            </label>
            <input
              className="form-control"
              name="routingNumber"
              inputMode="numeric"
              maxLength={9}
              value={values.routingNumber}
              onChange={handleChange}
            />
            {errors.routingNumber && touched.routingNumber && (
              <div className="text-danger mt-1">
                {errors.routingNumber as string}
              </div>
            )}
          </div>
          <div>
            <label className="form-label-custom" htmlFor="accountNumber">
              <span className="form-label-custom">Account Number</span>
              <span className="form-label-required">*</span>
            </label>
            <input
              className="form-control"
              name="accountNumber"
              inputMode="numeric"
              maxLength={17}
              value={values.accountNumber}
              onChange={handleChange}
            />
            {errors.accountNumber && touched.accountNumber && (
              <div className="text-danger mt-1">
                {errors.accountNumber as string}
              </div>
            )}
          </div>
          <div>
            <label className="form-label-custom" htmlFor="accountType">
              <span className="form-label-custom">Account Type</span>
              <span className="form-label-required">*</span>
            </label>
            <select
              className="form-control"
              name="accountType"
              value={values.accountType}
              onChange={handleChange}
            >
              <option value="Checking">Checking</option>
              <option value="Savings">Savings</option>
            </select>
          </div>
          <div className="d-flex gap-2 pt-2">
            <button
              type="button"
              className="btn btn-outline-secondary w-100"
              onClick={() => setStep('list')}
            >
              Back
            </button>
            <button
              type="submit"
              className="btn-custom w-100"
              disabled={registering}
            >
              {registering ? <ButtonSpinner /> : 'Add Bank Account'}
            </button>
          </div>
        </Form>
      )}
    </Formik>
  );

  const renderConfirm = () => (
    <Formik
      enableReinitialize
      initialValues={{
        amount1: revealed?.amount1 ?? '',
        amount2: revealed?.amount2 ?? '',
      }}
      validationSchema={confirmSchema}
      onSubmit={handleConfirm}
    >
      {({ values, errors, touched, handleChange }) => (
        <Form className="d-flex flex-column gap-3">
          <span>
            Enter the two deposit amounts that appear on your{' '}
            {activeAccount?.name
              ? `${activeAccount.name} •••• ${activeAccount.accountNumberLast4}`
              : 'bank'}{' '}
            statement (e.g. 0.07).
          </span>
          {revealed && (
            <div
              className="alert alert-info py-2 px-3 mb-0"
              style={{ fontSize: '0.85rem' }}
            >
              <strong>DEV:</strong> amounts auto-filled from CRB ({revealed.amount1}
              , {revealed.amount2}). Hidden in production.
            </div>
          )}
          <div>
            <label className="form-label-custom" htmlFor="amount1">
              <span className="form-label-custom">Deposit 1 ($)</span>
              <span className="form-label-required">*</span>
            </label>
            <input
              className="form-control"
              name="amount1"
              inputMode="decimal"
              placeholder="0.07"
              value={values.amount1}
              onChange={handleChange}
            />
            {errors.amount1 && touched.amount1 && (
              <div className="text-danger mt-1">{errors.amount1 as string}</div>
            )}
          </div>
          <div>
            <label className="form-label-custom" htmlFor="amount2">
              <span className="form-label-custom">Deposit 2 ($)</span>
              <span className="form-label-required">*</span>
            </label>
            <input
              className="form-control"
              name="amount2"
              inputMode="decimal"
              placeholder="0.21"
              value={values.amount2}
              onChange={handleChange}
            />
            {errors.amount2 && touched.amount2 && (
              <div className="text-danger mt-1">{errors.amount2 as string}</div>
            )}
          </div>
          <button
            type="button"
            className="btn btn-link p-0 align-self-start"
            onClick={handleResend}
            disabled={resending}
          >
            {resending ? 'Resending…' : "Didn't get them? Resend deposits"}
          </button>
          <div className="d-flex gap-2 pt-2">
            <button
              type="button"
              className="btn btn-outline-secondary w-100"
              onClick={() => setStep('list')}
            >
              Back
            </button>
            <button
              type="submit"
              className="btn-custom w-100"
              disabled={confirming}
            >
              {confirming ? <ButtonSpinner /> : 'Verify Account'}
            </button>
          </div>
        </Form>
      )}
    </Formik>
  );

  const titles: Record<string, string> = {
    list: title,
    register: 'Add Bank Details',
    confirm: 'Confirm Micro-Deposits',
  };

  return (
    <>
      <RightSidebarModal
        open
        onClose={onClose}
        title={titles[step]}
        description={
          step === 'list'
            ? 'Add a US bank account or confirm a pending one. Only verified accounts can be used for payments and payouts.'
            : undefined
        }
        width={480}
      >
        {step === 'list' && renderList()}
        {step === 'register' && renderRegister()}
        {step === 'confirm' && renderConfirm()}
      </RightSidebarModal>
      {pendingDelete &&
        createPortal(
          // Portal above the sidebar overlay (z-index 999999) so the confirm isn't
          // trapped behind it. The centered Bootstrap modal renders within this context.
          <div style={{ position: 'fixed', inset: 0, zIndex: 1000001 }}>
            <ConfirmationModal
              title="Remove Bank Account"
              subtitle="Are you sure you want to remove this account?"
              btnName1="Yes"
              btnName2="No"
              loading={deleting}
              onClose={() => setPendingDelete(null)}
              successHandler={handleDelete}
            />
          </div>,
          document.body
        )}
    </>
  );
};

export default CrbBankModal;
