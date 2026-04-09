import React, { useState } from 'react';
import { gql, useMutation } from '@apollo/client';
import { Storage } from 'aws-amplify';
import toast from 'react-hot-toast';
import { FALLBACK_PROFILE_ICON } from 'apps/seller/assets';
import { STEP_WISE_ONBOARDING_ACTION } from 'apps/seller/graphql/mutation/auth';

const PROFILE_UPLOAD_MAX_SIZE_BYTES = 5 * 1024 * 1024;
const PROFILE_UPLOAD_ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
]);
const PROFILE_UPLOAD_ALLOWED_EXTENSIONS = new Set(['png', 'jpg', 'jpeg']);

interface PersonalDetailsProps {
  onboardStatus: boolean;
  userImage?: string | null;
  fullName?: string;
  email?: string;
  registeredOn?: string;
  kycStatus?: string;
  handleEditDetails?: () => void;
  onProfileUpdated?: (newImageUrl: string) => void; // optional callback
}

const PersonalDetails: React.FC<PersonalDetailsProps> = ({
  // buyerId,
  onboardStatus,
  userImage,
  fullName,
  email,
  registeredOn,
  kycStatus,
  handleEditDetails,
  onProfileUpdated,
}) => {
  const [imgUrl, setImgUrl] = useState<string | undefined | null>(userImage);
  const [isUploading, setIsUploading] = useState(false);

  const [stepWiseOnboarding, { loading: mutationLoading }] = useMutation(
    STEP_WISE_ONBOARDING_ACTION
  );

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (!e.target.files || e.target.files.length === 0) {
      return;
    }

    const file = e.target.files[0];
    const extension = file.name.split('.').pop()?.toLowerCase() || '';
    const isAllowedType =
      PROFILE_UPLOAD_ALLOWED_MIME_TYPES.has(file.type) ||
      PROFILE_UPLOAD_ALLOWED_EXTENSIONS.has(extension);
    const isAllowedSize = file.size <= PROFILE_UPLOAD_MAX_SIZE_BYTES;

    if (!isAllowedType || !isAllowedSize) {
      toast.error('Please upload PNG or JPG files smaller than 5MB.');
      const input = document.getElementById('avatar-upload') as HTMLInputElement | null;
      if (input) input.value = '';
      return;
    }

    const toastId = toast.loading('Uploading...');
    try {
      setIsUploading(true);

      const ext = file.name.split('.').pop() || '';
      const key = `WTX-${Math.random().toString(36).substring(2, 15)}${ext ? `.${ext}` : ''}`;

      const stored = await Storage.put(key, file, { contentType: file.type });
      const urlWithParams = await Storage.get(stored.key, { level: 'public' });
      const ImageUrl = typeof urlWithParams === 'string' ? urlWithParams.split('?')[0] : '';

      const { data } = await stepWiseOnboarding({
        variables: {
          input: {
            // id: buyerId,
            image: ImageUrl,
            step: 'COMMON_STEP',
          },
        },
      });

      const result = data?.stepWiseOnboarding;
      if (!result?.success) {
        toast.error(result?.message || 'Failed to update profile');
      } else {
        toast.success('Profile picture updated successfully!');
        setImgUrl(ImageUrl);
        if (onProfileUpdated) onProfileUpdated(ImageUrl);
      }
    } catch (err: any) {
      console.error('upload error', err);
      toast.error(err?.message || 'Something went wrong during upload');
    } finally {
      setIsUploading(false);
      toast.dismiss(toastId);
      const input = document.getElementById('avatar-upload') as HTMLInputElement | null;
      if (input) input.value = '';
    }
  };

  return (
    <div className="d-flex justify-content-between">
      <div className="d-flex align-items-start mb-5">
        <div className="me-4">
          {/* Wrapper uses Bootstrap positional utilities */}
          <div className="position-relative d-inline-block" style={{ width: 96, height: 96 }}>
            <img
              src={imgUrl ?? FALLBACK_PROFILE_ICON}
              alt="profile"
              className="rounded-circle"
              style={{ width: '100%', height: '100%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.8)' }}
              data-aos="fade-up"
              data-aos-delay="100"
            />

            {/* Hidden native file input */}
            <input
              id="avatar-upload"
              type="file"
              accept=".png,.jpg,.jpeg,image/png,image/jpeg"
              onChange={handleImageChange}
              style={{ display: 'none' }}
              disabled={isUploading || mutationLoading}
            />

            <label
              htmlFor="avatar-upload"
              aria-label="Change profile photo"
              title={isUploading || mutationLoading ? 'Uploading...' : 'Change photo'}
              className="btn btn-light btn-sm rounded-circle border position-absolute d-flex align-items-center justify-content-center p-0 edit-profile-button-style"
            >
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden focusable="false">
                <path
                  d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1.003 1.003 0 0 0 0-1.42l-2.34-2.34a1.003 1.003 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82z"
                  fill="currentColor"
                />
              </svg>
            </label>
          </div>

          <div style={{ height: 8 }} />
        </div>

        <div>
          <h5 className="fw-bold">Personal Details</h5>
          <p className="mb-1">Full Name: {fullName || 'N/A'}</p>
          <p className="mb-1">Email ID: {email || 'N/A'}</p>
          <p className="mb-1">Registered On: {registeredOn || 'N/A'}</p>
          {onboardStatus && <p className="mb-0">KYB Status: {kycStatus || 'N/A'}</p>}
          {/* {handleEditDetails && (
            <div className="mt-2">
              <button className="btn btn-sm btn-link" onClick={handleEditDetails}>
                Edit details
              </button>
            </div>
          )} */}
        </div>
      </div>
    </div>
  );
};

export default PersonalDetails;

