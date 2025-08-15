'use client';
import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import DataRequestModal from './RequestDataModal';
import { useMutation } from '@apollo/client';
import { CREATE_GDPR_DATA_REQUEST } from 'apps/buyer/graphql/queries/gdpr';
import toast from 'react-hot-toast';

const dataOptions = [
  {
    key: 'ORDERS',
    title: 'Your Orders',
    description:
      'This file contains detailed information about your purchases on World TradeX. It includes order history, item names, categories, delivery addresses, tracking information, delivery dates, prices paid, billing information, invoices generated, and disputes filed.',
  },
  {
    key: 'TRANSACTION',
    title: 'Your Transactions',
    description:
      'Request a copy of your payments, escrow transactions, and invoice-related actions on your account.',
  },
  {
    key: 'BANK_DETAILS',
    title: 'Your Bank Details',
    description:
      'Get an export of your connected bank accounts, account numbers.',
  },
  {
    key: 'BROWSING_HISTORY',
    title: 'Your Browsing History',
    description:
      'Download your product views, recent searches, and activity logs for insights into how you use the platform.',
  },
  {
    key: 'ALL_DATA',
    title: 'Request All Your Data',
    description:
      'Request a complete downloadable archive of all data associated with your World TradeX account. This includes your orders, transactions, payment history, addresses, account activity logs, saved searches, preferences, and any account-related interactions with customer support.',
  },
  {
    key: 'MESSAGE',
    title: 'Messages',
    description:
      'Includes all your messages sent and received with sellers or buyers.',
  },
  {
    key: 'RFQS_POS',
    title: 'RFQs and POs',
    description: 'Export of your RFQs and purchase orders.',
  },
  {
    key: 'PRODUCTS',
    title: 'Saved or Uploaded Products',
    description: 'Details of all saved, posted, or favorited products.',
  },
  {
    key: 'REVIEWS',
    title: 'Your Reviews',
    description: 'List of reviews you’ve left and received.',
  },
  {
    key: 'PROFILE',
    title: 'Profile Information',
    description: 'Your personal and account profile information.',
  },
  {
    key: 'DISPUTE',
    title: 'Dispute Records',
    description: 'Includes dispute case history.',
  },
];

const RequestData: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [buyerId, setBuyerId] = useState('');
  const [loadingKey, setLoadingKey] = useState<string | null>(null); // Track which key is loading

  useEffect(() => {
    const userID = localStorage.getItem('userId') || '';
    setBuyerId(userID);
  }, []);

  const [CreateGdprRequest] = useMutation(CREATE_GDPR_DATA_REQUEST, {
    context: { clientName: 'gdpr' },
  });

  const handleCreateRequestAction = async (key: string) => {
    setLoadingKey(key);
    try {
      const { data } = await CreateGdprRequest({
        variables: {
          input: {
            userId: buyerId,
            userRequest: [key],
            userType: 'BUYER',
          },
        },
      });

      if (data?.createGdprRequest?.success) {
        toast.success(data.createGdprRequest.message);
        setShowModal(true);
        setTimeout(() => {
          setShowModal(false);
        }, 1000);
      } else {
        toast.error(data?.createGdprRequest?.message || 'Request failed');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Something went wrong');
    } finally {
      setLoadingKey(null);
    }
  };

  return (
    <Container className="my-5 mb-10">
      <h3 className="fw-bold mb-2">Request your Data</h3>
      <p className="text-muted mb-4" style={{ maxWidth: 700 }}>
        Please select the data you want. Don’t forget you can access a lot of
        data instantly by logging in to your World TradeX account.
      </p>

      {dataOptions.map((item) => (
        <Card key={item.key} className="mb-3 shadow-sm border-0 mb-2">
          <Card.Body>
            <Row className="align-items-center">
              <Col md={9}>
                <h6 className="fw-bold mb-2">{item.title}</h6>
                <p className="text-muted mb-0" style={{ fontSize: '0.95rem' }}>
                  {item.description}
                </p>
              </Col>
              <Col md={3} className="text-md-end mt-3 mt-md-0">
                <button
                  type="submit"
                  disabled={loadingKey === item.key}
                  className="btn-filled"
                  onClick={() => handleCreateRequestAction(item.key)}
                >
                  {loadingKey === item.key ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm loader-btn"
                        role="status"
                        aria-hidden="true"
                      ></span>
                      <span className="sr-only"> Loading...</span>
                    </>
                  ) : (
                    'Submit Request'
                  )}
                </button>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      ))}

      <DataRequestModal
        show={showModal}
        handleClose={() => setShowModal(false)}
      />
    </Container>
  );
};

export default RequestData;
