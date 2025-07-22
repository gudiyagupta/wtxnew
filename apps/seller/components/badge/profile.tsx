import React from 'react';

interface ProfileBadgeProps {
  imageSrc: string;
  name: string;
  role: string;
}

export const ProfileBadge: React.FC<ProfileBadgeProps> = ({
  imageSrc,
  name,
  role,
}) => {
  return (
    <div className="d-flex align-items-center">
      <img
        src={imageSrc}
        alt={`${name}'s profile`}
        className="rounded-circle me-3"
        width="40"
        height="40"
      />
      <div>
        <div className="fw-medium">{name}</div>
        <small className="text-secondary">{role}</small>
      </div>
    </div>
  );
};
