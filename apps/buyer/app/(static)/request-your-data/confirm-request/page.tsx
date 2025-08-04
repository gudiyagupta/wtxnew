'use client';
import { useMutation } from '@apollo/client';
import { CONFIRM_GDPR_DATA_REQUEST } from 'apps/buyer/graphql/queries/gdpr';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Container, Card, Row, Col } from 'react-bootstrap';
import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import { useSearchParams } from 'next/navigation'; // ✅ Next.js built-in hook
import moment from 'moment';

const ConfirmRequest: React.FC = () => {
  const searchParams = useSearchParams();
  const [token, setToken] = useState<string | null>(null);
  const [date, setdate] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [ConfirmGdprRequestedData] = useMutation(CONFIRM_GDPR_DATA_REQUEST, {
    context: { clientName: 'gdpr' },
  });

  useEffect(() => {
    const tokenFromUrl = searchParams.get('token');
    const dateFromUrl = searchParams.get('expire');
    if (tokenFromUrl && dateFromUrl) {
      setToken(tokenFromUrl);
      setdate(dateFromUrl);
    } else {
      toast.error('No verification token found in the URL.');
    }
  }, [searchParams]);

  const handleConfirmRequestAction = async () => {
    setIsLoading(true);
    try {
      const { data } = await ConfirmGdprRequestedData({
        variables: {
          verificationToken: token,
        },
      });

      if (data?.confirmGdprRequestedData?.success) {
        toast.success(data.confirmGdprRequestedData.message);
      } else {
        toast.error(data?.confirmGdprRequestedData?.message);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mt-100 mb-10">
      <Container className="d-flex justify-content-center align-items-center min-vh-100 bg-light px-3 py-5">
        <Card
          className="shadow rounded-4 p-4"
          style={{ maxWidth: '500px', width: '100%' }}
        >
          <div className="text-center mb-4">
            <div
              className="bg-primary-color rounded-circle d-inline-flex justify-content-center align-items-center"
              style={{ width: 40, height: 40 }}
            >
              <i className="bi bi-file-earmark-text text-white"></i>
            </div>
            <h5 className="mt-3 mb-1 fw-bold">World Trade X</h5>
            <div className="text-muted small">Data Request Portal</div>
          </div>

          <h6 className="text-center fw-bold mb-3">
            Confirm Your Data Request
          </h6>
          <p className="text-center text-muted small">
            We've received your request to access your personal data from World
            Trade X.
            <br />
            Your privacy and the protection of your data are fundamental to our
            mission.
          </p>

          <div className="bg-light border rounded p-3 mb-3">
            <h6 className="fw-bold mb-2">Request Details</h6>
            <Row className="mb-2">
              <Col xs={6} className="text-muted small">
                Request Type:
              </Col>
              <Col xs={6} className="text-end small fw-semibold">
                Orders Data Access
              </Col>
            </Row>
            <Row className="mb-2">
              <Col xs={6} className="text-muted small">
                Status:
              </Col>
              <Col xs={6} className="text-end small fw-semibold">
                Pending Confirmation
              </Col>
            </Row>
            <Row>
              <Col xs={6} className="text-muted small">
                Valid Until:
              </Col>
              <Col xs={6} className="text-end small fw-semibold">
                {moment(Number(date)).isValid()
                  ? moment(Number(date)).format('D MMMM YYYY HH:mm')
                  : 'Invalid Date'}
              </Col>
            </Row>
          </div>

          <div className="bg-warning-color bg-opacity-25 text-dark rounded p-3 mb-3 small">
            <strong>
              <AlertTriangle size={14} className="text-dark mb-1" /> Important
              Notice
            </strong>
            <br />
            Please confirm your request within 5 days. After confirmation, we'll
            begin processing your data request in accordance with data
            protection regulations.
          </div>

          <button
            onClick={handleConfirmRequestAction}
            className="btn-internal-submit-button border-red-300"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                ></span>
                loading...
              </>
            ) : (
              'Confirm Data Request'
            )}
          </button>

          <p className="text-center text-muted mt-4 mb-0 small">
            Questions about your data request?{' '}
            <Link href="#">Contact our Privacy Team</Link>
          </p>
          <p className="text-center text-muted small">
            © 2024 World Trade X. All rights reserved.
          </p>
        </Card>
      </Container>
    </div>
  );
};

export default ConfirmRequest;
