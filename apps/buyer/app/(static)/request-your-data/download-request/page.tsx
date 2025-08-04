'use client';
import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Table, Alert, Button, Spinner } from 'react-bootstrap';
import { Download } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useLazyQuery } from '@apollo/client';
import toast from 'react-hot-toast';
import './download.css';
import { GDPR_DOWNLOAD_REQUEST } from 'apps/buyer/graphql/queries/gdpr';

const DownloadDataPage: React.FC = () => {
  const searchParams = useSearchParams();
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const tokenFromUrl = searchParams.get('token');
    if (tokenFromUrl) {
      setToken(tokenFromUrl);
    } else {
      toast.error('No verification token found in the URL.');
    }
  }, [searchParams]);

  const [fetchDownloadUrl, { loading }] = useLazyQuery(GDPR_DOWNLOAD_REQUEST, {
    onCompleted: (data) => {
      const file = data?.downloadGdprData;
      if (file?.url) {
        const link = document.createElement('a');
        link.href = file.url;
        link.download = file.name || 'download';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Download started');
      } else {
        toast.error('Download URL not found.');
      }
    },
    onError: () => {
      toast.error('Something went wrong while fetching the download link.');
    },
    context: { clientName: 'gdpr' }, // Optional based on your Apollo client setup
    fetchPolicy: 'no-cache',
  });

  const handleDownload = () => {
    if (!token) {
      toast.error('Missing download token.');
      return;
    }
    fetchDownloadUrl({
      variables: {
        requestDownloadVerificationToken: token,
      },
    });
  };

  return (
    <div className="mt-90 py-5 download-page-wrapper">
      <Container>
        <Row className="justify-content-center py-5">
          <Col md={10} lg={8}>
            <h2 className="text-center fw-bold text-theme-color mb-2">
              Download Your World Trade X Data
            </h2>
            <p className="text-center text-muted mb-4">
              Here are the files that you requested. The links will be available
              for 90 days, after which they will expire automatically.
            </p>

            <Alert variant="warning" className="text-center fw-medium mb-4">
              <span className="text-dark fw-bold">⚠ Please avoid downloading your data</span>{' '}
              on public or shared devices or uploading the files where others
              may access them.
            </Alert>

            <div className="bg-white rounded shadow-sm">
              <div className="p-3 border-bottom fw-semibold">Available Downloads</div>
              <Table responsive hover className="mb-0">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Size</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="fw-medium">WorldTradeX_DataArchive.zip</td>
                    <td>22 MB</td>
                    <td>
                      <Button
                        variant="link"
                        className="p-0 text-decoration-none text-primary d-flex align-items-center"
                        onClick={handleDownload}
                        disabled={loading}
                      >
                        <Download className="me-1" size={18} />
                        {loading ? (
                          <>
                            Downloading... <Spinner size="sm" className="ms-2" />
                          </>
                        ) : (
                          'Download'
                        )}
                      </Button>
                    </td>
                  </tr>
                </tbody>
              </Table>
            </div>

            <p className="text-center text-muted mt-4">
              Need help? Contact our support team for assistance with your data
              downloads.
            </p>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default DownloadDataPage;
