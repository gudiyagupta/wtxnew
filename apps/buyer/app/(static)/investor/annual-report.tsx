import React, { useState } from 'react';

interface Document {
  id: string;
  title: string;
  type: 'pdf' | 'doc';
  url?: string;
}

interface YearData {
  year: number;
  documents: Document[];
}

const annualReportsData: YearData[] = [
  {
    year: 2025,
    documents: [
      { id: '1', title: '2025 Proxy Statement', type: 'pdf' },
      { id: '2', title: '2024 Annual Report', type: 'pdf' },
      { id: '3', title: '2024 Letter to Shareholders', type: 'pdf' },
    ],
  },
  {
    year: 2024,
    documents: [
      { id: '4', title: '2024 Proxy Statement', type: 'pdf' },
      { id: '5', title: '2023 Annual Report', type: 'pdf' },
      { id: '6', title: '2023 Letter to Shareholders', type: 'pdf' },
    ],
  },
  {
    year: 2023,
    documents: [
      { id: '7', title: '2023 Proxy Statement', type: 'pdf' },
      { id: '8', title: '2022 Annual Report', type: 'pdf' },
      { id: '9', title: '2022 Letter to Shareholders', type: 'pdf' },
    ],
  },
  {
    year: 2022,
    documents: [
      { id: '10', title: '2022 Proxy Statement', type: 'pdf' },
      { id: '11', title: '2021 Annual Report', type: 'pdf' },
      { id: '12', title: '2021 Letter to Shareholders', type: 'pdf' },
    ],
  },
  {
    year: 2021,
    documents: [
      { id: '13', title: '2021 Proxy Statement', type: 'pdf' },
      { id: '14', title: '2020 Annual Report', type: 'pdf' },
      { id: '15', title: '2020 Letter to Shareholders', type: 'pdf' },
    ],
  },
  {
    year: 2020,
    documents: [
      { id: '16', title: '2020 Proxy Statement', type: 'pdf' },
      { id: '17', title: '2019 Annual Report', type: 'pdf' },
      { id: '18', title: '2019 Letter to Shareholders', type: 'pdf' },
    ],
  },
  {
    year: 2019,
    documents: [
      { id: '19', title: '2019 Proxy Statement', type: 'pdf' },
      { id: '20', title: '2018 Annual Report', type: 'pdf' },
      { id: '21', title: '2018 Letter to Shareholders', type: 'pdf' },
    ],
  },
];

// PDF Icon SVG matching the original design
const PdfIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    className="me-3 flex-shrink-0"
  >
    <rect x="2" y="1" width="10" height="14" fill="#dc3545" rx="1" />
    <rect x="3" y="2" width="8" height="1" fill="white" />
    <rect x="3" y="4" width="6" height="1" fill="white" />
    <rect x="3" y="6" width="7" height="1" fill="white" />
    <text x="4" y="11" fontSize="4" fill="white" fontWeight="bold">
      PDF
    </text>
  </svg>
);

const ChevronRight = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path
      fillRule="evenodd"
      d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"
    />
  </svg>
);

const ChevronDown = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path
      fillRule="evenodd"
      d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z"
    />
  </svg>
);

export const AnnualReports: React.FC = () => {
  const [expandedYear, setExpandedYear] = useState<number | null>(2025); // Only one year can be open

  const toggleYear = (year: number) => {
    // If clicking the currently expanded year, close it. Otherwise, open the clicked year
    setExpandedYear(expandedYear === year ? null : year);
  };

  const isExpanded = (year: number) => expandedYear === year;

  return (
    <div className="container-fluid" style={{ maxWidth: '800px' }}>
      <h3 className="mb-4">Annual reports, proxies and shareholder letters</h3>

      <div className="bg-white border border-light-subtle shadow-sm">
        {annualReportsData.map((yearData, index) => (
          <div
            key={yearData.year}
            className={`border-bottom mt-1 border-light-subtle ${
              index === annualReportsData.length - 1 ? 'border-bottom-0' : ''
            }`}
          >
            {/* Year Header */}
            <button
              onClick={() => toggleYear(yearData.year)}
              className={` w-100 d-flex align-items-center justify-content-between px-3 px-md-4 py-3 text-start border-0 rounded-0 ${
                isExpanded(yearData.year) ? 'text-white' : 'bg-light text-dark'
              }`}
              style={{
                backgroundColor: isExpanded(yearData.year)
                  ? '#495057'
                  : '#f8f9fa',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                if (!isExpanded(yearData.year)) {
                  e.currentTarget.style.backgroundColor = '#e9ecef';
                }
              }}
              onMouseLeave={(e) => {
                if (!isExpanded(yearData.year)) {
                  e.currentTarget.style.backgroundColor = '#f8f9fa';
                }
              }}
            >
              <span className="fs-5 fw-medium">{yearData.year}</span>
              <div className="ms-4">
                {isExpanded(yearData.year) ? <ChevronDown /> : <ChevronRight />}
              </div>
            </button>

            {/* Documents Content */}
            <div
              className="overflow-hidden"
              style={{
                maxHeight: isExpanded(yearData.year) ? '400px' : '0',
                opacity: isExpanded(yearData.year) ? 1 : 0,
                transition: 'all 0.3s ease-in-out',
              }}
            >
              <div style={{ backgroundColor: '#f8f9fa' }}>
                {yearData.documents.map((doc, docIndex) => (
                  <div
                    key={doc.id}
                    className={`border-bottom border-light ${
                      docIndex === yearData.documents.length - 1
                        ? 'border-bottom-0'
                        : ''
                    }`}
                  >
                    <a
                      href={doc.url || '#'}
                      className="d-flex align-items-center px-4 px-md-5 py-3 text-decoration-none text-primary"
                      style={{ transition: 'background-color 0.2s ease' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#e9ecef';
                        e.currentTarget.style.textDecoration = 'underline';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.textDecoration = 'none';
                      }}
                    >
                      <PdfIcon />
                      <span className="fs-6">{doc.title}</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AnnualReports;
