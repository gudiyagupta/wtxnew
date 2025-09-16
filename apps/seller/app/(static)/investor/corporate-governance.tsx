import React, { useState, useEffect } from 'react';
import './investor.css';
import { useCMSData } from 'apps/seller/hooks/useCmsData';
import { Spinner } from '@wtx/shared/ui';
import { getFileIcon } from './sec-filling';

interface Document {
  _id: string;
  file?: {
    name?: string;
    url?: string;
    mimeType?: string;
  };
}

interface GovernanceItem {
  _id: string;
  title?: string;
  description?: string;
  documents?: Document[];
}

const CorporateGovernance: React.FC = () => {
  const { data, loading } = useCMSData<{ items: GovernanceItem[] }>(
    'governance-documents'
  );
  const CorporateDetail = data?.items ?? [];

  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Auto-expand first item with more than one document
  useEffect(() => {
    const firstWithMultipleDocs = CorporateDetail.findIndex(
      (item) => (item.documents?.length ?? 0) > 1
    );
    if (firstWithMultipleDocs !== -1) {
      setActiveIndex(firstWithMultipleDocs);
    }
  }, [CorporateDetail]);

  const handleClick = (index: number, documents: Document[] = []) => {
    if (documents.length === 1 && documents[0]?.file?.url) {
      window.open(documents[0].file.url, '_blank');
    } else {
      setActiveIndex((prev) => (prev === index ? null : index));
    }
  };

  return (
    <Spinner show={loading}>
      <div className="container py-5">
        <h2 className="mb-3 fw-bold">Corporate governance</h2>
        {CorporateDetail?.length === 0 ? (
          <tr>
            <td colSpan={4} className="text-center">
              No data available
            </td>
          </tr>
        ) : (
          <>
            {/* Tab Navigation */}
            <div className="mb-4 text-uppercase fw-semibold small d-flex flex-wrap gap-3">
              {CorporateDetail?.map((item, index) => (
                <a
                  key={item._id}
                  href="#"
                  className={`amazon-link ${
                    activeIndex === index ? 'active' : ''
                  }`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleClick(index, item?.documents);
                  }}
                >
                  {item?.title}
                </a>
              ))}
            </div>

            {/* Content Area */}
            {CorporateDetail?.map((item, index) => {
              const isActive = index === activeIndex;
              const hasMultipleDocs = (item?.documents?.length ?? 0) > 1;

              if (!isActive || !hasMultipleDocs) return null;

              return (
                <div key={item._id} className="p-3 mb-3 rounded shadow-sm">
                  <h5 className="text-dark">{item?.title}</h5>
                  <ul className="list-unstyled">
                    {item.documents?.map((doc) => (
                      <li
                        key={doc._id}
                        className="mb-2 d-flex align-items-center"
                      >
                        {getFileIcon(doc?.file)}
                        <a
                          href={doc?.file?.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ms-2 d-flex align-items-center text-decoration-none text-dark"
                        >
                          {doc?.file?.name ?? 'Untitled Document'}
                        </a>
                      </li>
                    ))}
                  </ul>
                  {item?.description && (
                    <p className="mb-2">{item?.description}</p>
                  )}
                </div>
              );
            })}
          </>
        )}
      </div>
    </Spinner>
  );
};

export default CorporateGovernance;
