import React from 'react';
import { useCMSData } from 'apps/buyer/hooks/useCmsData';
import { Spinner } from '@wtx/shared/ui';
import { getFileIcon } from './sec-filling';

// CMS file structure
interface CMSFile {
  name?: string;
  url?: string;
  type?: string;
}

// Raw document structure from CMS
interface RawDocument {
  file?: CMSFile;
}

// Raw quarterly data per item
interface RawQuarterData {
  year?: number;
  quarter?: string;
  documents?: RawDocument[];
}

// CMS response structure
interface CMSResponse {
  success?: boolean;
  items?: RawQuarterData[];
}

// Transformed document item
interface DocumentItem {
  name: string;
  url: string;
  type?: string;
}

interface GroupedQuarter {
  quarter: string;
  documents: DocumentItem[];
}

interface GroupedYearData {
  year: number;
  quarters: GroupedQuarter[];
}

// Transformer function
const transformQuarterlyData = (
  data: RawQuarterData[] = []
): GroupedYearData[] => {
  const yearMap = new Map<number, GroupedYearData>();

  data.forEach((item) => {
    const year = item?.year;
    const quarter = item?.quarter ?? 'Unknown Quarter';

    const formattedDocs: DocumentItem[] =
      item?.documents?.map((doc) => ({
        name: doc?.file?.name ?? 'Untitled',
        url: doc?.file?.url ?? '#',
        type: doc?.file?.type,
      })) ?? [];

    if (year === undefined) return;

    if (!yearMap.has(year)) {
      yearMap.set(year, {
        year,
        quarters: [{ quarter, documents: formattedDocs }],
      });
    } else {
      yearMap.get(year)?.quarters.push({ quarter, documents: formattedDocs });
    }
  });

  return Array.from(yearMap.values());
};

// Main component
const QuarterlyResults: React.FC = () => {
  const { data, loading } = useCMSData<CMSResponse>('quarterly-reports');

  const groupedData = transformQuarterlyData(data?.items ?? []);

  return (
    <Spinner show={loading}>
      <div className="container py-5">
        <h3 className="mb-4">Quarterly results</h3>
        {groupedData?.length === 0 ? (
          <tr>
            <td colSpan={4} className="text-center">
              No data available
            </td>
          </tr>
        ) : (
          <>
            {groupedData?.map((yearData) => (
              <div key={yearData.year} className="mb-5">
                <h4 className="fw-semibold mb-4">{yearData.year}</h4>

                <div className="row">
                  {yearData?.quarters?.map((quarter) => (
                    <div
                      key={quarter.quarter}
                      className="col-md-6 col-lg-3 mb-4"
                    >
                      <div>
                        <h6 className="border-bottom pb-2 mb-3">
                          {quarter?.quarter}
                        </h6>
                        <ul className="list-unstyled">
                          {quarter?.documents?.map((doc, idx) => (
                            <li key={idx} className="mb-2">
                              <a
                                href={doc?.url ?? '#'}
                                className="d-flex align-items-center text-decoration-none text-dark"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {getFileIcon(doc)}
                                <span className="fs-6 ms-2">
                                  {doc?.name ?? 'Untitled'}
                                </span>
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
          </>
        )}
      </div>
    </Spinner>
  );
};

export default QuarterlyResults;
