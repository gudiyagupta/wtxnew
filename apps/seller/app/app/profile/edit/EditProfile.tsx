'use client';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@apollo/client';
// custom
import EditBusinessInfo from './EditBusinessInfo';
import EditBusinessProfile from './EditBusinessProfile';
import EditBusinessDocument from './EditBusinessDocument';
// api
import { GET_ONBOARDING_PROGRESS } from 'apps/seller/graphql/queries/profile';

const EditProfile = () => {
  const searchParams = useSearchParams();
  const editDetails = searchParams.get('details');

  const { data: onboardingProgressData } = useQuery(GET_ONBOARDING_PROGRESS);

  {
    /* personal | business-info | business-profile | business-documents */
  }
  return (
    <div className="card">
      <div className="card-body mt-4 p-4">
        {editDetails === 'personal' && (
          <div>
            <h4>Edit Personal Details</h4>
            {/* Render Personal Details form here */}
          </div>
        )}
        {editDetails === 'business-info' && (
          <div>
            <h4>Edit Business Information</h4>
            <EditBusinessInfo
              details={onboardingProgressData?.getOnboardingProgress?.step1Data}
            />
          </div>
        )}

        {editDetails === 'business-profile' && (
          <div>
            <h4>Edit Business Profile</h4>
            <EditBusinessProfile 
              details={onboardingProgressData?.getOnboardingProgress?.step2Data}
            />
          </div>
        )}

        {editDetails === 'business-documents' && (
          <div>
            <h4>Edit Business Documents</h4>
            <EditBusinessDocument 
              details={onboardingProgressData?.getOnboardingProgress?.step3Data}
               />
          </div>
        )}
      </div>
    </div>
  );
};

export default EditProfile;
