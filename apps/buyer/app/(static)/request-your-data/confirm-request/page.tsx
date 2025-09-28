'use client';

import { useMutation, useQuery } from '@apollo/client';
import {
  CONFIRM_GDPR_DATA_REQUEST,
  GET_REQUEST_BY_TOKEN,
} from 'apps/buyer/graphql/queries/gdpr';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Container, Card, Row, Col } from 'react-bootstrap';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import moment from 'moment';
import { AlertTriangle } from 'lucide-react';

const ConfirmRequest: React.FC = () => {
  const searchParams = useSearchParams();
  const [token, setToken] = useState<string | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSuccessConfirm, setIsSuccessConfirm] = useState<boolean>(false);

  const [ConfirmGdprRequestedData] = useMutation(CONFIRM_GDPR_DATA_REQUEST, {
    context: { clientName: 'gdpr' },
  });

  // Extract token + expiry date from URL
  useEffect(() => {
    const tokenFromUrl = searchParams.get('token');
    const dateFromUrl = searchParams.get('expire');
    if (tokenFromUrl && dateFromUrl) {
      setToken(tokenFromUrl);
      setDate(dateFromUrl);
    } else {
      toast.error('No verification token found in the URL.');
    }
  }, [searchParams]);

  // Fetch request details with token
  const {
    data: requestData,
    loading: requestLoading,
    refetch,
  } = useQuery(GET_REQUEST_BY_TOKEN, {
    variables: { requestToken: token ?? '' },
    skip: !token, // run only if token exists
    context: { clientName: 'gdpr' },
    fetchPolicy: 'network-only',
  });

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
        setIsSuccessConfirm(true);
        refetch(); // refresh request details after confirmation
      } else {
        toast.error(data?.confirmGdprRequestedData?.message);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const requestInfo = requestData?.getRequestByToken?.data;
  const isConfirmed = requestInfo?.isConfirmed ?? false;
  const requestStatus = requestInfo?.requestStatus ?? 'Pending';
  const userRequest = requestInfo?.userRequest ?? [];

  return (
    <div className="mt-100 mb-10">
      <Container className="d-flex justify-content-center align-items-center min-vh-100 bg-light px-3 py-5">
        <Card
          className="shadow rounded-4 p-4"
          style={{ maxWidth: '500px', width: '100%' }}
        >
          {isSuccessConfirm || isConfirmed ? (
            <div className="text-center">
              <h5 className="fw-bold mb-3">Your request has been received</h5>
              <p className="text-muted small">
                We’re working on compiling the personal data you requested from
                World TradeX. In most cases, your data will be ready within 30
                days.
                <br />
                <br />
                In rare cases — for example, if the request is particularly
                complex or if we are experiencing high request volumes — it may
                take longer. If this happens, we’ll let you know right away.
                <br />
                <br />
                You can still access much of your data anytime by logging in to
                your World TradeX account, where you can also manage and update
                your personal information.
              </p>
            </div>
          ) : (
            <>
              <div className="text-center mb-4">
                <div
                  className="bg-primary-color rounded-circle d-inline-flex justify-content-center align-items-center"
                  style={{ width: 40, height: 40 }}
                >
                  <i className="bi bi-file-earmark-text text-white"></i>
                </div>
                <h5 className="mt-3 mb-1 fw-bold">World TradeX</h5>
                <div className="text-muted small">Data Request Portal</div>
              </div>

              <h6 className="text-center fw-bold mb-3">
                Confirm Your Data Request
              </h6>
              <p className="text-center text-muted small">
                We've received your request to access your personal data from
                World TradeX.
                <br />
                Your privacy and the protection of your data are fundamental to
                our mission.
              </p>

              <div className="bg-light border rounded p-3 mb-3">
                <h6 className="fw-bold mb-2">Request Details</h6>
                <Row className="mb-2">
                  <Col xs={6} className="text-muted small">
                    Request Type:
                  </Col>
                  <Col xs={6} className="text-end small fw-semibold">
                    {userRequest.length > 0 ? (
                      <div className="text-end">
                        {userRequest.map((type: string, index: number) => (
                          <div key={index} className="mb-1">
                            {type}
                          </div>
                        ))}
                      </div>
                    ) : (
                      'N/A' 
                    )}
                  </Col>
                </Row>
                <Row className="mb-2">
                  <Col xs={6} className="text-muted small">
                    Status:
                  </Col>
                  <Col xs={6} className="text-end small fw-semibold">
                    {requestStatus}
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
                  <AlertTriangle size={14} className="text-dark mb-1" />{' '}
                  Important Notice
                </strong>
                <br />
                Please confirm your request within 5 days. After confirmation,
                we'll begin processing your data request in accordance with data
                protection regulations.
              </div>

              <button
                onClick={handleConfirmRequestAction}
                className="btn-internal-submit-button border-red-300 w-100"
                disabled={isLoading || requestLoading || isConfirmed}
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
            </>
          )}

          <div className="mt-3">
            <p className="text-center text-muted mb-0 small">
              Questions about your data request?{' '}
              <Link href="/contact-us"> Contact our Privacy Team</Link>
            </p>
            <p className="text-center text-muted small mb-0">
              © 2025 World TradeX. All rights reserved.
            </p>
          </div>
        </Card>
      </Container>
    </div>
  );
};

export default ConfirmRequest;
