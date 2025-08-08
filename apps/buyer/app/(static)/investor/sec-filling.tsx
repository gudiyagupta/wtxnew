import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Table, Form } from 'react-bootstrap';
import Select from 'react-select';
import moment from 'moment';
import {
  FileText,
  BarChart2,
  Image as ImageIcon,
  Presentation,
  File,
} from 'lucide-react';
import { Spinner } from '@wtx/shared/ui';
import { useCMSData } from 'apps/buyer/hooks/useCmsData';
import { formatDate } from 'apps/buyer/utils/functions';

// --- Types ---
interface FileInfo {
  url?: string;
  name?: string;
  type?: string;
}

interface Document {
  file?: FileInfo;
}

interface Filing {
  updatedAt?: string;
  formName?: string;
  description?: string;
  document?: Document;
}

// --- Constants ---
const formOptions = [
  { name: 'Form 10-K', value: '10-K' },
  { name: 'Form 10-Q', value: '10-Q' },
  { name: 'Form 8-K',  value: '8-K'  },
  { name: 'Form DEF 14A', value: 'DEF 14A' },
  { name: 'Form S-1',   value: 'S-1'   },
  { name: 'Form S-3',   value: 'S-3'   },
  { name: 'Form 20-F',  value: '20-F'  },
  { name: 'Form 6-K',   value: '6-K'   },
  { name: 'Form 4',     value: '4'     },
  { name: 'Form 13D',   value: '13D'   },
  { name: 'Form 13G',   value: '13G'   },
  { name: 'Form SD',    value: 'SD'    },
  { name: 'Form 11-K',  value: '11-K'  },
  { name: 'Form S-8',   value: 'S-8'   },
  { name: 'Form 424B5', value: '424B5' },
  { name: 'Form 3',     value: '3'     },
].map((f) => ({ value: f.value, label: f.name }));

const currentYear = new Date().getFullYear();
const years = Array.from({ length: currentYear - 1999 }, (_, i) => {
  const y = currentYear - i;
  return { value: y.toString(), label: y.toString() };
});

// --- File Icon ---
export const getFileIcon = (file?: FileInfo): React.ReactNode => {
  const fileType = file?.type?.toLowerCase();
  const extension = file?.name?.split('.').pop()?.toLowerCase();

  if (!fileType || !extension)
    return <File size={18} className="text-secondary" />;
  if (fileType.includes('spreadsheet') || /xlsx?|csv/.test(extension))
    return <BarChart2 size={18} className="text-success" />;
  if (fileType.includes('word') || /docx?/.test(extension))
    return <FileText size={18} className="text-primary" />;
  if (fileType.includes('presentation') || /pptx?/.test(extension))
    return <Presentation size={18} className="text-warning" />;
  if (
    fileType.startsWith('image') ||
    /(jpg|jpeg|png|gif|webp|bmp|svg)/.test(extension)
  )
    return <ImageIcon size={18} />;
  if (fileType.includes('pdf') || extension === 'pdf')
    return <FileText size={18} className="text-danger" />;
  return <File size={18} className="text-secondary" />;
};

const Section16Filings: React.FC = () => {
  const [formName, setFormName] = useState<string>('');
  const [year, setYear] = useState<string>('');
  const [endpoint, setEndpoint] = useState<string>('sec-filings');
  const [filterLoading, setFilterLoading] = useState(false);

  // ✅ Track previous endpoint to avoid repeated loading triggers
  const [prevEndpoint, setPrevEndpoint] = useState<string>('sec-filings');

  // Dynamically build endpoint based on selected filters
  useEffect(() => {
    const query: string[] = [];
    if (year) query.push(`year=${year}`);
    if (formName) query.push(`formName=${encodeURIComponent(formName)}`);

    const newEndpoint =
      query.length > 0 ? `sec-filings?${query.join('&')}` : 'sec-filings';

    // ✅ Only update if endpoint actually changed
    if (newEndpoint !== prevEndpoint) {
      setEndpoint(newEndpoint);
      setPrevEndpoint(newEndpoint);
      setFilterLoading(true); // start loading on new filter
    }
  }, [formName, year]);

  const { data, loading } = useCMSData<{ items?: Filing[] }>(endpoint);
  const filings = data?.items ?? [];

  // ✅ Reset local filter loading when CMS is done loading
  useEffect(() => {
    if (!loading && filterLoading) {
      const timeout = setTimeout(() => {
        setFilterLoading(false);
      }, 1000); // short delay to prevent flicker
      return () => clearTimeout(timeout);
    }
  }, [loading, filterLoading]);

  const isLoading = loading || filterLoading;

  return (
    <Spinner show={isLoading}>
      <Container className="mt-4">
        <Row className="mb-3">
          <Col md={6}>
            <Form.Group controlId="formSelect">
              <Form.Label className="fw-semibold">Form</Form.Label>
              <Select
                options={formOptions}
                placeholder="Select Form"
                value={formOptions.find((f) => f.value === formName) ?? null}
                onChange={(option) => setFormName(option?.value ?? '')}
                isSearchable
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group controlId="yearSelect">
              <Form.Label className="fw-semibold">Filing Year</Form.Label>
              <Select
                options={years}
                placeholder="Select Year"
                value={years.find((y) => y.value === year) ?? null}
                onChange={(option) => setYear(option?.value ?? '')}
                isSearchable
              />
            </Form.Group>
          </Col>
        </Row>

        <Table bordered hover responsive className="text-sm align-middle">
          <thead className="table-light">
            <tr>
              <th>Filing Date</th>
              <th>Form</th>
              <th>Description</th>
              <th>View</th>
            </tr>
          </thead>
          <tbody>
            {filings.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center">
                  No data available
                </td>
              </tr>
            ) : (
              filings.map((filing, idx) => (
                <tr key={idx}>
                  <td>
                    {filing?.updatedAt ? formatDate(filing?.updatedAt) : '-'}
                  </td>
                  <td>
                    <span className="text-primary">
                      {filing?.formName ?? '-'}
                    </span>
                  </td>
                  <td
                    className="text-break"
                    style={{ maxWidth: '200px', whiteSpace: 'normal' }}
                    title={filing?.description ?? '-'}
                  >
                    {filing?.description
                      ? filing.description.length <= 120
                        ? filing.description
                        : `${filing.description.slice(0, 100)}...`
                      : '-'}
                  </td>
                  {/* <td>{filing?.description ?? '-'}</td> */}
                  <td>
                    {filing?.document?.file?.url ? (
                      <a
                        href={filing.document.file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={filing.document.file.name}
                      >
                        {getFileIcon(filing.document.file)}
                      </a>
                    ) : (
                      '-'
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </Container>
    </Spinner>
  );
};

export default Section16Filings;
