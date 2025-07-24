import React from 'react';
import { FileText, Download, Mic, Presentation } from 'lucide-react';
import { useCMSData } from 'apps/buyer/hooks/useCmsData';

interface DocumentItem {
  type: 'earnings' | 'earnings-pdf' | 'webcast' | 'presentation' | '10-q';
  label: string;
  url?: string;
}

interface QuarterData {
  quarter: string;
  documents: DocumentItem[];
}

interface YearData {
  year: string;
  quarters: QuarterData[];
}

const data: YearData[] = [
  {
    year: '2025',
    quarters: [
      {
        quarter: 'Q1 Earnings',
        documents: [
          { type: 'earnings', label: 'Earnings Release' },
          { type: 'earnings-pdf', label: 'Earnings Release (PDF)' },
          { type: 'webcast', label: 'Webcast' },
          { type: 'presentation', label: 'Presentation' },
          { type: '10-q', label: '10-Q' },
        ],
      },
    ],
  },
  {
    year: '2024',
    quarters: [
      {
        quarter: 'Q4 Earnings',
        documents: [
          { type: 'earnings', label: 'Earnings Release' },
          { type: 'earnings-pdf', label: 'Earnings Release (PDF)' },
          { type: 'webcast', label: 'Webcast' },
          { type: 'presentation', label: 'Presentation' },
        ],
      },
      {
        quarter: 'Q3 Earnings',
        documents: [
          { type: 'earnings', label: 'Earnings Release' },
          { type: 'earnings-pdf', label: 'Earnings Release (PDF)' },
          { type: 'webcast', label: 'Webcast' },
          { type: 'presentation', label: 'Presentation' },
        ],
      },
      {
        quarter: 'Q2 Earnings',
        documents: [
          { type: 'earnings', label: 'Earnings Release' },
          { type: 'earnings-pdf', label: 'Earnings Release (PDF)' },
          { type: 'webcast', label: 'Webcast' },
          { type: 'presentation', label: 'Presentation' },
        ],
      },
      {
        quarter: 'Q1 Earnings',
        documents: [
          { type: 'earnings', label: 'Earnings Release' },
          { type: 'earnings-pdf', label: 'Earnings Release (PDF)' },
          { type: 'webcast', label: 'Webcast' },
          { type: 'presentation', label: 'Presentation' },
        ],
      },
    ],
  },
];

const getIcon = (type: DocumentItem['type']) => {
  switch (type) {
    case 'earnings':
      return <FileText className="text-primary me-2" size={16} />;
    case 'earnings-pdf':
      return <Download className="text-danger me-2" size={16} />;
    case 'webcast':
      return <Mic className="text-secondary me-2" size={16} />;
    case 'presentation':
      return <Presentation className="text-danger me-2" size={16} />;
    case '10-q':
      return <FileText className="text-danger me-2" size={16} />;
    default:
      return <FileText className="text-muted me-2" size={16} />;
  }
};

const QuarterlyResults: React.FC = () => {
   const { data:reports, loading } = useCMSData<any>('quarterly-reports');
    
  return (
    <div className="container py-5">
      <h3 className="mb-4">Quarterly results</h3>

      {data.map((yearData) => (
        <div key={yearData.year} className="mb-5">
          <h4 className="fw-semibold mb-4">{yearData.year}</h4>

          <div className="row">
            {yearData.quarters.map((quarter) => (
              <div key={quarter.quarter} className="col-md-6 col-lg-3 mb-4">
                <div>
                  <h6 className="border-bottom pb-2 mb-3">{quarter.quarter}</h6>
                  <ul className="list-unstyled">
                    {quarter.documents.map((doc, idx) => (
                      <li key={idx} className="mb-2">
                        <a
                          href={doc.url || '#'}
                          className="d-flex align-items-center text-decoration-none text-dark"
                        >
                          {getIcon(doc.type)}
                          <span className="small">{doc.label}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default QuarterlyResults;
