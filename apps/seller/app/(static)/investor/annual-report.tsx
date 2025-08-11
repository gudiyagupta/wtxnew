import React, { useState, useCallback } from 'react';
import { Spinner } from '@wtx/shared/ui';
import { useCMSData } from 'apps/seller/hooks/useCmsData';
import { getFileIcon } from './sec-filling';

// ---------------- Types ----------------

interface CMSFile {
  url?: string;
  name?: string;
  type?: string;
  id?: string;
}

interface CMSDocument {
  file?: CMSFile;
}

interface CMSYearlyReport {
  year?: number;
  documents?: CMSDocument[];
}

interface CMSResponse {
  success?: boolean;
  items?: CMSYearlyReport[];
}

// ---------------- Icons ----------------

const PdfIcon: React.FC = () => (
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

const ChevronRight: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path
      fillRule="evenodd"
      d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"
    />
  </svg>
);

const ChevronDown: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path
      fillRule="evenodd"
      d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z"
    />
  </svg>
);

// ---------------- Component ----------------

const AnnualReports: React.FC = () => {
  const [expandedYear, setExpandedYear] = useState<number | null>(2025);
  const { data, loading } = useCMSData<CMSResponse>('annual-reports');
  const reports = data?.items ?? [];

  const toggleYear = useCallback((year?: number) => {
    if (!year) return;
    setExpandedYear((prev) => (prev === year ? null : year));
  }, []);

  const isExpanded = useCallback(
    (year?: number) => expandedYear === year,
    [expandedYear]
  );

  return (
    <Spinner show={loading}>
      <div className="container-fluid" style={{ maxWidth: '800px' }}>
        <h3 className="mb-4">
          Annual reports, proxies and shareholder letters
        </h3>

        {reports?.length === 0 ? (
          <div className="text-muted">No data available.</div>
        ) : (
          <div className="bg-white border border-light-subtle shadow-sm">
            {reports?.map((yearData, index) => (
              <div
                key={yearData?.year ?? index}
                className={`border-bottom mt-1 border-light-subtle ${
                  index === (reports?.length ?? 0) - 1 ? 'border-bottom-0' : ''
                }`}
              >
                {/* Year Header */}
                <button
                  onClick={() => toggleYear(yearData?.year)}
                  className={`w-100 d-flex align-items-center justify-content-between px-3 px-md-4 py-3 text-start border-0 rounded-0 ${
                    isExpanded(yearData?.year) ? 'text-white' : 'text-dark'
                  }`}
                  style={{
                    backgroundColor: isExpanded(yearData?.year)
                      ? '#495057'
                      : '#f8f9fa',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    if (!isExpanded(yearData?.year))
                      e.currentTarget.style.backgroundColor = '#e9ecef';
                  }}
                  onMouseLeave={(e) => {
                    if (!isExpanded(yearData?.year))
                      e.currentTarget.style.backgroundColor = '#f8f9fa';
                  }}
                >
                  <span className="fs-5 fw-medium">{yearData?.year}</span>
                  <div className="ms-4">
                    {isExpanded(yearData?.year) ? (
                      <ChevronDown />
                    ) : (
                      <ChevronRight />
                    )}
                  </div>
                </button>

                {/* Documents */}
                <div
                  className="overflow-hidden"
                  style={{
                    maxHeight: isExpanded(yearData?.year) ? '400px' : '0',
                    opacity: isExpanded(yearData?.year) ? 1 : 0,
                    transition: 'all 0.3s ease-in-out',
                  }}
                >
                  <div style={{ backgroundColor: '#f8f9fa' }}>
                    {yearData?.documents?.length ? (
                      yearData?.documents?.map((doc, docIndex) => (
                        <div
                          key={doc?.file?.id ?? docIndex}
                          className={`border-bottom border-light ${
                            docIndex === (yearData?.documents?.length ?? 0) - 1
                              ? 'border-bottom-0'
                              : ''
                          }`}
                        >
                          <a
                            href={doc?.file?.url ?? '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="d-flex align-items-center px-4 px-md-5 py-3 text-decoration-none text-primary"
                            style={{ transition: 'background-color 0.2s ease' }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#e9ecef';
                              e.currentTarget.style.textDecoration =
                                'underline';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor =
                                'transparent';
                              e.currentTarget.style.textDecoration = 'none';
                            }}
                          >
                            {getFileIcon(doc?.file)}
                            <span className="fs-6 ms-2">
                              {doc?.file?.name ?? 'Untitled Document'}
                            </span>
                          </a>
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-3 text-muted">
                        No documents available.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Spinner>
  );
};

export default AnnualReports;
