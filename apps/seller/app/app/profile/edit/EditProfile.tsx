'use client';
import { useSearchParams } from 'next/navigation';
import EditBusinessInfo from './EditBusinessInfo';
import EditBusinessProfile from './EditBusinessProfile';
import EditBusinessDocument from './EditBusinessDocument';

const EditProfile = () => {
  const searchParams = useSearchParams();
  const editDetails = searchParams.get('details');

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
            <EditBusinessInfo />
          </div>
        )}

        {editDetails === 'business-profile' && (
          <div>
            <h4>Edit Business Profile</h4>
            <EditBusinessProfile />
          </div>
        )}

        {editDetails === 'business-documents' && (
          <div>
            <h4>Edit Business Documents</h4>
            <EditBusinessDocument />
          </div>
        )}
      </div>
    </div>
  );
};

export default EditProfile;
