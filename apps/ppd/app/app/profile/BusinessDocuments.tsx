import { RenderMedia } from 'apps/ppd/components';
import { DetailsProps } from './interface';

const BusinessDocuments: React.FC<DetailsProps> = ({
  details,
  handleEditDetails,
}) => {
  const renderSection = (files: any, title?: string) => (
    <div className="mb-4">
      {title && <h6 className="fw-semibold">{title}</h6>}
      <div className="d-flex flex-wrap gap-3">
        {Array?.isArray(files) ? (
          files?.map((file, idx) => (
            <div key={idx}>
              <RenderMedia key={file?.url || idx} item={file} />
            </div>
          ))
        ) : (
          <RenderMedia item={files} />
        )}
      </div>
    </div>
  );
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
        {details?.additionalCertificateName && (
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
