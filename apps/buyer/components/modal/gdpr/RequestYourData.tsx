import React, { useState } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import DataRequestModal from './RequestDataModal';

const dataOptions = [
  {
    title: 'Your Orders',
    description:
      'This file contains detailed information about your purchases on World TradeX. It includes order history; item names, categories, delivery addresses, tracking information, delivery dates, prices paid, billing information, invoices generated, and disputes filed.',
  },
  {
    title: 'Your Transactions',
    description:
      'Request a copy of your payments, escrow transactions, and invoice-related actions on your account.',
  },
  {
    title: 'Your Bank Details',
    description:
      'Get an export of your connected bank accounts, account numbers.',
  },
  {
    title: 'Your Browsing History',
    description:
      'Download your product views, recent searches, and activity logs for insights into how you use the platform.',
  },
  {
    title: 'Request All Your Data',
    description:
      'Request a complete downloadable archive of all data associated with your World TradeX account. This includes your orders, transactions, payment history, addresses, account activity logs, saved searches, preferences, and any account-related interactions with customer support.',
  },
];

const RequestData: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const handleSubmit = () => {
    setShowModal(true);
  };

  const handleClose = () => {
    setShowModal(false);
  };
  return (
    <Container className="my-5">
      <h3 className="fw-bold mb-2">Request your Data</h3>
      <p className="text-muted mb-4" style={{ maxWidth: 700 }}>
        Please select the data you want. Don’t forget you can access a lot of
        data instantly by logging in to your World TradeX account.
      </p>

      {dataOptions.map((item, index) => (
        <Card key={index} className="mb-3 shadow-sm border-0">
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
                  className="btn-filled"
                  onClick={handleSubmit}
                >
                  Submit Request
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
