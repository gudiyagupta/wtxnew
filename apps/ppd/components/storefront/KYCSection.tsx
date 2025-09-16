import { Shield, Check, Tag, FileText, Award, Mail, Phone } from 'lucide-react';

interface Certificate {
  id: string;
  url: string;
  desc?: string;
  name: string;
  type?: string;
}

interface SellerInfo {
  businessRegistrationNumber: string;
  typeOfBusiness: string;
  typeOfIndustry: string;
  businessEmailId: string;
  businessPhoneNumber: string;
  companyWebsite: string;
  aboutCompany: string;
  usdaNumber: string;
}

interface Step3Data {
  businessRegistrationCertificate?: Certificate[];
  additionalCertificateName?: string;
  additionalCertifications?: Certificate[] | null;
  companyLogo?: Certificate;
  companyImagesVideos?: Certificate[] | null;
  awardsRecognition?: Certificate[] | null;
}

interface KYCSectionProps {
  seller: SellerInfo;
  certificatesData: Step3Data;
}

export function KYCSection({ seller, certificatesData }: KYCSectionProps) {
  return (
    <div className="space-y-6">
      
      {/* KYC Verification Status */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6" data-testid="text-kyc-title">
          Verification Status
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center">
                <Check className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="font-semibold text-gray-900 dark:text-white" data-testid="text-identity-verified">
                  Identity Verified
                </div>
                {/* <div className="text-sm text-gray-600 dark:text-gray-300">Government ID confirmed</div> */}
              </div>
            </div>
            <Shield className="h-5 w-5 text-accent" />
          </div>
          {/* Add other verification statuses here if available */}
        </div>
        {/* <div className="mt-6 p-4 bg-primary/10 dark:bg-primary/20 rounded-xl border border-primary/20">
          <div className="flex items-center gap-3">
            <Award className="h-5 w-5 text-primary" />
            <div>
              <div className="font-semibold text-primary" data-testid="text-trusted-seller">
                Trusted Seller
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-300">Premium verified business</div>
            </div>
          </div>
        </div> */}
      </div>

      {/* Business Information */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6" data-testid="text-business-info-title">
          Business Information
        </h2>
        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Business Registration Number</label>
            <div className="mt-2 text-gray-900 dark:text-white" data-testid="text-business-registration-number">
              {seller?.businessRegistrationNumber || 'N/A'}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">USDA Farm Number</label>
            <div className="mt-2 text-gray-900 dark:text-white" data-testid="text-business-registration-number">
              {seller?.usdaNumber || 'N/A'}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Type of Business</label>
            <div className="mt-2 text-gray-900 dark:text-white" data-testid="text-type-of-business">
              {seller?.typeOfBusiness || 'N/A'}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Industry</label>
            <div className="mt-2 text-gray-900 dark:text-white" data-testid="text-type-of-industry">
              {seller?.typeOfIndustry || 'N/A'}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Business Email</label>
            <div className="mt-2 flex items-center gap-2 text-gray-900 dark:text-white" data-testid="text-business-email">
              <Mail className="h-4 w-4 text-gray-400" />
              <span>{seller?.businessEmailId || 'N/A'}</span>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Business Phone</label>
            <div className="mt-2 flex items-center gap-2 text-gray-900 dark:text-white" data-testid="text-business-phone">
              <Phone className="h-4 w-4 text-gray-400" />
              <span>{seller?.businessPhoneNumber || 'N/A'}</span>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Company Website</label>
            <div className="mt-2 text-gray-900 dark:text-white" data-testid="text-company-website">
              <a
                href={seller?.companyWebsite?.startsWith('http') ? seller?.companyWebsite : `http://${seller?.companyWebsite}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                {seller?.companyWebsite || 'N/A'}
              </a>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">About Company</label>
            <div className="mt-2 text-gray-900 dark:text-white whitespace-pre-line" data-testid="text-about-company">
              {seller?.aboutCompany || 'N/A'}
            </div>
          </div>
        </div>
      </div>

      {/* Certificates & Awards */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6" data-testid="text-certificates-title">
          Certificates & Awards
        </h2>

        {/* Business Registration Certificates */}
        {certificatesData?.businessRegistrationCertificate && certificatesData?.businessRegistrationCertificate.length > 0 && (
          <div className="mb-4">
            <strong>Business Registration Certificates:</strong>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {certificatesData?.businessRegistrationCertificate?.map((cert, idx) => (
                <a
                  key={idx}
                  href={cert?.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-blue-600 truncate"
                  title={cert.name}
                >
                  <img src={cert?.url} alt={cert?.desc} className='h-32'/>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Additional Certifications */}
         {Array.isArray(certificatesData?.additionalCertifications) &&
          certificatesData.additionalCertifications.length > 0 && (
            <div className="mb-4">
              <strong>Additional Certifications:</strong>

              {(() => {
                // group by desc (normalize invalid/empty desc to 'Other')
                const map = new Map<string, any[]>();
                certificatesData.additionalCertifications.forEach((cert: any) => {
                  let desc = cert?.desc;
                  if (!desc || typeof desc !== 'string' || /^additionalCertificates\[\d+\]\./.test(desc)) {
                    desc = 'Other';
                  } else {
                    desc = desc.trim();
                  }
                  if (!map.has(desc)) map.set(desc, []);
                  map.get(desc)!.push(cert);
                });

                return Array.from(map.entries()).map(([desc, groupFiles], idx) => (
                  <div key={`group-${idx}`} className="mt-3">
                    <div className="font-semibold">{desc}</div>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {groupFiles.map((cert: any, i: number) => (
                        <a
                          key={i}
                          href={cert?.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-blue-600 truncate"
                          title={cert?.name || cert?.desc}
                        >
                          <img src={cert?.url} alt={cert?.desc || cert?.name} className="h-32 object-contain" />
                        </a>
                      ))}
                    </div>
                  </div>
                ));
              })()}
            </div>
          )}

        {/* Company Logo */}
        {certificatesData?.companyLogo && certificatesData?.companyLogo.url && (
          <div className="mb-4">
            <strong>Company Logo:</strong>
            <img
              src={certificatesData.companyLogo.url}
              alt={certificatesData.companyLogo.desc || 'Company Logo'}
              className="h-32 mt-2 rounded-lg object-contain border border-gray-200"
            />
          </div>
        )}

        {/* Company Images & Videos */}
        {certificatesData?.companyImagesVideos && certificatesData?.companyImagesVideos.length > 0 && (
          <div className="mb-4">
            <strong>Company Images & Videos:</strong>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {certificatesData?.companyImagesVideos?.map((media, idx) => (
                <img
                  key={idx}
                  src={media.url}
                  alt={media.desc}
                  className="rounded-lg object-contain h-32"
                />
              ))}
            </div>
          </div>
        )}

        {/* Awards & Recognition */}
        {certificatesData?.awardsRecognition && certificatesData.awardsRecognition?.length > 0 && (
          <div className="mb-4">
            <strong>Awards & Recognition:</strong>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {certificatesData?.awardsRecognition?.map((award, idx) => (
                <img
                  key={idx}
                  src={award.url}
                  alt={award.desc}
                  className="rounded-lg object-cover h-32"
                />
              ))}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
