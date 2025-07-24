import React from 'react';
import { Container, Row, Col, Table, Form } from 'react-bootstrap';
import { useCMSData } from 'apps/buyer/hooks/useCmsData';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';
import { FileText, BarChart2, Image, Presentation, File } from 'lucide-react';

interface Document {
  file?: FileInfo;
}

interface Filing {
  filingDate?: string;
  formName?: string;
  description?: string;
  document?: Document;
}

export interface FileInfo {
  url?: string;
  name?: string;
  type?: string;
}

export const getFileIcon = (file?: FileInfo): React.ReactNode => {
  if (!file?.type || !file?.name) return null;

  const fileType = file.type.toLowerCase();
  const extension = file.name.split('.').pop()?.toLowerCase() || '';

  let icon: React.ReactNode = <File size={18} className="text-grey" />;

  if (fileType.includes('spreadsheet') || /xlsx?|csv/.test(extension)) {
    icon = <BarChart2 size={18} className="text-success" />; // green
  } else if (fileType.includes('word') || /docx?/.test(extension)) {
    icon = <FileText size={18} className="text-primary" />; // blue
  } else if (fileType.includes('presentation') || /pptx?/.test(extension)) {
    icon = <Presentation size={18} className="text-warning" />; // orange
  } else if (
    fileType.startsWith('image') ||
    /(jpg|jpeg|png|gif|webp|bmp|svg)/.test(extension)
  ) {
    icon = <Image size={18} />; // default
  } else if (fileType.includes('pdf') || extension === 'pdf') {
    icon = <FileText size={18} className="text-danger" />; // red
  }

  return icon;
};

const Section16Filings: React.FC = () => {
  const { data, loading } = useCMSData<{ items?: Filing[] }>('sec-filings');
  const SecFilingList = data?.items;

  return (
    <Spinner show={loading}>
      <Container className="mt-4">
        <Row className="mb-3">
          <Col md={6}>
            <Form.Group controlId="groupSelect">
              <Form.Label className="fw-semibold">Group</Form.Label>
              <Form.Select>
                <option>Section 16 Filings</option>
                <option>Quarterly</option>
                <option>Annually</option>
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group controlId="yearSelect">
              <Form.Label className="fw-semibold">Filing year</Form.Label>
              <Form.Select>
                <option>2025</option>
                <option>2024</option>
                <option>2023</option>
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>

        <Table bordered hover responsive className="text-sm align-middle">
          <thead className="table-light">
            <tr>
              <th>Filing date</th>
              <th>Form</th>
              <th>Description</th>
              <th>View</th>
            </tr>
          </thead>
          <tbody>
            {SecFilingList?.map((filing, index) => (
              <tr key={index}>
                <td>
                  {filing.filingDate
                    ? moment(filing.filingDate).format('lll')
                    : '-'}
                </td>
                <td>
                  <a href="#" className="text-primary text-decoration-none">
                    {filing.formName ?? '-'}
                  </a>
                </td>
                <td>{filing.description ?? '-'}</td>
                <td className="cursor-pointer">
                  <a href={filing.document?.file?.url} target="_blank">
                    {' '}
                    {getFileIcon(filing.document?.file)}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Container>
    </Spinner>
  );
};

export default Section16Filings;
