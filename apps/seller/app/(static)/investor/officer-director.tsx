import React, { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { Image } from 'react-bootstrap';
import { useCMSData } from 'apps/buyer/hooks/useCmsData';
import { Spinner } from '@wtx/shared/ui';
import { NO_PROFILE_IMAGE } from 'apps/buyer/assets';

interface CMSFile {
  url?: string;
  name?: string;
  type?: string;
  id?: string;
}

interface CMSDocument {
  file?: CMSFile;
  _id?: string;
}

interface CMSOfficer {
  _id: string;
  name: string;
  position: string;
  document?: CMSDocument;
  bio?: string;
}

const Officers: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);
  const { data, loading } = useCMSData<any>('board-members');
  const boardList: CMSOfficer[] = data?.items ?? [];

  const toggle = (index: number) => {
    setActiveIndex((prev) => (prev === index ? null : index));
  };

  return (
    <Spinner show={loading}>
      <div className="container py-4">
        <h3 className="fw-bold mb-3">Board and Officers</h3>
        <h5 className="mb-4">Officers</h5>
        {boardList?.length === 0 ? (
          <tr>
            <td colSpan={4} className="text-center">
              No data available
            </td>
          </tr>
        ) : (
          <>
            {boardList?.map((officer, index) => {
              const isActive = index === activeIndex;
              // const imageUrl = officer?.document?.file?.url;

              return (
                <div
                  key={officer._id}
                  className={`border rounded mb-2 overflow-hidden`}
                  style={{
                    backgroundColor: isActive ? '#232f3e' : '#f8f9fa',
                    color: isActive ? '#fff' : '#000',
                  }}
                >
                  <button
                    className="w-100 border-0 text-start d-flex justify-between align-items-center p-3"
                    onClick={() => toggle(index)}
                    style={{
                      backgroundColor: 'transparent',
                      color: isActive ? '#fff' : '#000',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div className="fw-bold">{officer?.name ?? 'N/A'}</div>
                      <small>{officer?.position ?? 'N/A'}</small>
                    </div>
                    {isActive ? <ChevronUp color="#fff" /> : <ChevronDown />}
                  </button>

                  {isActive && (
                    <div className="px-3 pb-4 d-flex flex-column flex-md-row bg-light">
                      (
                        <Image
                          src={officer?.document?.file?.url || NO_PROFILE_IMAGE.src}
                          alt={officer?.name}
                          rounded
                          className="me-4 mb-3 mb-md-0 mt-4"
                          style={{ width: 150, height: 150 }}
                        />
                      )
                      <div className="text-dark mt-4" style={{ maxWidth: 700, overflowWrap: 'anywhere' }}>
                        <p style={{ marginBottom: 0 }}>
                          {officer?.bio ?? 'No biography available.'}
                        </p>
                      </div>
                    </div>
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

export default Officers;
