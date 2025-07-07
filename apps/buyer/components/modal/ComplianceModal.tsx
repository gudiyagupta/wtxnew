import CloseIcon from '../../assets/Close.png';
import { Spinner } from '@wtx/shared/ui';
import NoDataFound from '../no-data-found';

interface ComplianceModalProps {
  isOpen: boolean;
  complianceLoading: boolean;
  complianceData: any;
  onClose: () => void;
}

const ComplianceModal: React.FC<ComplianceModalProps> = ({
  isOpen,
  complianceLoading,
  complianceData,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div>
      <div
        className="modal show d-block compliance-modal"
        style={{
          background: '#00000080',
          overflowY: 'auto',
          overflowX: 'auto',
        }}
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div
          className="modal-dialog modal-dialog-centered"
          style={{ maxWidth: '820px' }}
          role="document"
        >
          <div
            className="modal-content position-relative p-4"
            style={{
              maxHeight: '80vh',
              overflowY: 'auto',
              overflowX: 'auto',
            }}
          >
            {/* Close Button */}
            <div
              className="position-absolute"
              style={{ right: '10px', top: '10px', cursor: 'pointer' }}
              onClick={onClose}
            >
              <img
                src={CloseIcon.src}
                alt="close"
                style={{ width: '20px', height: '20px' }}
              />
            </div>

            {/* Modal Header */}
            <h2 className="text-center mb-4">Compliance Information</h2>

            {/* Compliance Details */}
            <Spinner show={complianceLoading}>
              <div className="compliance-details">
                {complianceData ? (
                  complianceData?.fedexCompliance?.countryDetails?.map(
                    (country: any, index: number) => (
                      <div key={index} style={{ marginBottom: '20px' }}>
                        <h3>Country: {country?.countryCode}</h3>
                        <p>Category: {country?.category}</p>
                        {country?.shipmentDetails?.map(
                          (shipment: any, sIndex: number) => (
                            <div key={sIndex} style={{ marginLeft: '20px' }}>
                              <h4>Shipment Level: {shipment?.level}</h4>
                              <h5>Required Documents:</h5>
                              <ul>
                                {shipment?.regulatoryDocuments?.map(
                                  (doc: any) => (
                                    <li key={doc.id}>
                                      <strong>{doc.name}</strong> (
                                      {doc?.allowability})
                                      {doc?.documentUrl && (
                                        <a
                                          href={decodeURIComponent(
                                            doc?.documentUrl
                                          )}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          style={{ marginLeft: '10px' }}
                                        >
                                          View Document
                                        </a>
                                      )}
                                    </li>
                                  )
                                )}
                              </ul>
                              <h5>Advisories:</h5>
                              <table
                                className="table table-striped table-bordered"
                                style={{ marginTop: '10px' }}
                              >
                                <thead>
                                  <tr>
                                    <th>Code</th>
                                    <th>Type</th>
                                    <th>Text</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {shipment?.regulatoryCountryAdvisories?.map(
                                    (advisory: any, aIndex: number) => (
                                      <tr key={aIndex}>
                                        <td>{advisory?.message?.code}</td>
                                        <td>
                                          {advisory?.types
                                            ? advisory?.types?.join(', ')
                                            : ''}
                                        </td>
                                        <td>
                                          {advisory?.message?.text ||
                                            'No details available'}
                                        </td>
                                      </tr>
                                    )
                                  )}
                                </tbody>
                              </table>
                            </div>
                          )
                        )}
                      </div>
                    )
                  )
                ) : (
                  <NoDataFound type="Data" />
                )}
              </div>
            </Spinner>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComplianceModal;
