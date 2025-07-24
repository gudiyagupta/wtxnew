import React from 'react';
import { FileText, FileSpreadsheet } from 'lucide-react';
import { Container, Row, Col, Table, Form } from 'react-bootstrap';
import { useCMSData } from 'apps/buyer/hooks/useCmsData';

interface Filing {
  date: string;
  form: string;
  description: string;
  pdf: boolean;
  xls: boolean;
}

const filings: Filing[] = [
  {
    date: 'Jul 17, 2025',
    form: '4',
    description: 'Statement of Changes in Beneficial Ownership',
    pdf: true,
    xls: true,
  },
  {
    date: 'Jul 15, 2025',
    form: '4',
    description: 'Statement of Changes in Beneficial Ownership',
    pdf: true,
    xls: true,
  },
  {
    date: 'Jul 10, 2025',
    form: '4',
    description: 'Statement of Changes in Beneficial Ownership',
    pdf: true,
    xls: true,
  },
  {
    date: 'Jul 08, 2025',
    form: '4',
    description: 'Statement of Changes in Beneficial Ownership',
    pdf: true,
    xls: true,
  },
  {
    date: 'Jul 03, 2025',
    form: '4',
    description: 'Statement of Changes in Beneficial Ownership',
    pdf: true,
    xls: true,
  },
  {
    date: 'Jul 01, 2025',
    form: '4',
    description: 'Statement of Changes in Beneficial Ownership',
    pdf: true,
    xls: true,
  },
  {
    date: 'Jul 01, 2025',
    form: '144',
    description: 'Report of proposed sale of securities',
    pdf: true,
    xls: false,
  },
  {
    date: 'Jun 27, 2025',
    form: '144',
    description: 'Report of proposed sale of securities',
    pdf: true,
    xls: false,
  },
  {
    date: 'Jun 05, 2025',
    form: '4',
    description: 'Statement of Changes in Beneficial Ownership',
    pdf: true,
    xls: true,
  },
  {
    date: 'Jun 04, 2025',
    form: '4',
    description: 'Statement of Changes in Beneficial Ownership',
    pdf: true,
    xls: true,
  },
];

const Section16Filings: React.FC = () => {
     const { data:reports, loading } = useCMSData<any>('sec-filings');
  return (
    <Container className="mt-4">
      <Row className="mb-3">
        <Col md={6}>
          <Form.Group controlId="groupSelect">
            <Form.Label className="fw-semibold">Group</Form.Label>
            <Form.Select>
              <option>Section 16 Filings</option>
              <option>Quarterly</option>
              <option>Annualy</option>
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
          {filings.map((filing, index) => (
            <tr key={index}>
              <td>{filing.date}</td>
              <td>
                <a href="#" className="text-primary text-decoration-none">
                  {filing.form}
                </a>
              </td>
              <td>{filing.description}</td>
              <td>
                {filing.pdf && (
                  <a href="#" className="me-2 text-danger" title="PDF">
                    <FileText size={18} />
                  </a>
                )}
                {filing.xls && (
                  <a href="#" className="text-success" title="XLS">
                    <FileSpreadsheet size={18} />
                  </a>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
};

export default Section16Filings;
