import { Certificate, Seller } from 'apps/seller/utils/schema';
import { Shield, Check, Tag, FileText, Award, Mail, Phone, Clock } from 'lucide-react';

interface KYCSectionProps {
  seller: Seller;
  certificates: Certificate[];
}

export function KYCSection({ seller, certificates }: KYCSectionProps) {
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
                <div className="text-sm text-gray-600 dark:text-gray-300">Government ID confirmed</div>
              </div>
            </div>
            <Shield className="h-5 w-5 text-accent" />
          </div>

          <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center">
                <Check className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="font-semibold text-gray-900 dark:text-white" data-testid="text-business-license">
                  Business License
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300">Valid until Dec 2024</div>
              </div>
            </div>
            <Tag className="h-5 w-5 text-accent" />
          </div>

          <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center">
                <Check className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="font-semibold text-gray-900 dark:text-white" data-testid="text-tax-info">
                  Tax Information
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300">EIN verified</div>
              </div>
            </div>
            <FileText className="h-5 w-5 text-accent" />
          </div>
        </div>

        <div className="mt-6 p-4 bg-primary/10 dark:bg-primary/20 rounded-xl border border-primary/20">
          <div className="flex items-center gap-3">
            <Award className="h-5 w-5 text-primary" />
            <div>
              <div className="font-semibold text-primary" data-testid="text-trusted-seller">
                Trusted Seller
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-300">Premium verified business</div>
            </div>
          </div>
        </div>
      </div>

      {/* Business Information */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6" data-testid="text-business-info-title">
          Business Information
        </h2>
        
        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Business Address</label>
            <div className="mt-2 text-gray-900 dark:text-white whitespace-pre-line" data-testid="text-business-address">
              {seller.address}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Contact Information</label>
            <div className="mt-2 space-y-2">
              <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                <Mail className="h-4 w-4 text-gray-400" />
                <span data-testid="text-business-email">{seller.email}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                <Phone className="h-4 w-4 text-gray-400" />
                <span data-testid="text-business-phone">{seller.phone}</span>
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Business Hours</label>
            <div className="mt-2 text-gray-900 dark:text-white whitespace-pre-line" data-testid="text-business-hours">
              {seller.businessHours}
            </div>
          </div>
        </div>
      </div>

      {/* Certificates & Awards */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6" data-testid="text-certificates-title">
          Certificates & Awards
        </h2>
        
        <div className="grid grid-cols-2 gap-4">
          {certificates.map((certificate) => (
            <img
              key={certificate.id}
              src={certificate.image}
              alt={certificate.name}
              className="w-full h-24 object-cover rounded-lg border border-gray-200 dark:border-gray-600"
              data-testid={`img-certificate-${certificate.id}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
