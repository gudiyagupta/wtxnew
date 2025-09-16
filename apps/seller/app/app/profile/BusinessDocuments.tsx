import { RenderMedia } from 'apps/seller/components';
import { DetailsProps } from './interface';

const BusinessDocuments: React.FC<DetailsProps> = ({
  details,
  handleEditDetails,
}) => {
  const renderSection = (files: any, title?: string) => (
    <div className="mb-4">
      {title && <h6 className="fw-semibold">{title}</h6>}
      <div className="d-flex flex-wrap gap-3">
        {Array.isArray(files) ? (
          files.map((file: any, idx: number) => (
            <div key={idx}>
              <RenderMedia item={file} />
            </div>
          ))
        ) : (
          <RenderMedia item={files} />
        )}
      </div>
    </div>
  );

  // Helper: groups flat files by desc (desc -> files[])
  const groupByDesc = (files: any[]) => {
    const map = new Map<string, any[]>();
    files.forEach((f) => {
      // normalize desc
      const rawDesc = f?.desc;
      const desc =
        typeof rawDesc === 'string' && rawDesc.trim()
          ? rawDesc.trim()
          : 'Other';
      if (!map.has(desc)) map.set(desc, []);
      map.get(desc)!.push(f);
    });
    return Array.from(map.entries()); // [ [desc, files[]], ... ]
  };

  return (
    <div>
      <div className="mb-4">
        <div className="d-flex align-items-baseline justify-content-between">
          <h5 className="fw-bold">Business Documents</h5>
          <button className="btn_light_blue" onClick={handleEditDetails}>
            Edit
          </button>
        </div>

        {renderSection(
          details?.businessRegistrationCertificate,
          'Business Registration Certificate'
        )}

        {/* Additional Certifications - several possible shapes handled */}
        {/* 1) grouped shape (additionalCertificates: [{ additionalCertificateName, additionalCertifications }]) */}
        {Array.isArray(details?.additionalCertificates) &&
          details.additionalCertificates.length > 0 && (
            <>
              <h6 className="fw-bold mt-4">Additional Certifications</h6>
              {details.additionalCertificates.map(
                (grp: any, idx: number) => {
                  const title =
                    grp?.additionalCertificateName ||
                    `Certificate ${idx + 1}`;
                  return (
                    <div key={idx} className="mb-3">
                      {renderSection(grp?.additionalCertifications || [], title)}
                    </div>
                  );
                }
              )}
            </>
          )}

        {/* 2) flat shape (additionalCertifications: [{..., desc}, ...]) */}
        {!Array.isArray(details?.additionalCertificates) &&
          Array.isArray(details?.additionalCertifications) &&
          details.additionalCertifications.length > 0 && (
            <>
              <h6 className="fw-bold mt-4">Additional Certifications</h6>
              {groupByDesc(details.additionalCertifications).map(
                ([desc, files], idx) => (
                  <div key={idx} className="mb-3">
                    {renderSection(files, desc)}
                  </div>
                )
              )}
            </>
          )}

        {/* 3) legacy single-field fallback */}
        {!Array.isArray(details?.additionalCertificates) &&
          !Array.isArray(details?.additionalCertifications) &&
          details?.additionalCertificateName && (
            <>
              <h6 className="fw-bold mt-4">Additional Certifications</h6>
              <p className="mb-1">{details?.additionalCertificateName}</p>
              {renderSection(details?.additionalCertifications)}
            </>
          )}

        {details?.companyLogo && renderSection(details?.companyLogo, 'Company Logo')}
        {details?.companyImagesVideos?.length > 0 && renderSection(details?.companyImagesVideos, 'Company Images/Videos')}
        {details?.awardsRecognition?.length > 0 && renderSection(details?.awardsRecognition, 'Awards & Recognition')}
      </div>
    </div>
  );
};

export default BusinessDocuments;

