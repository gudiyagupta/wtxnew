import React from 'react';

interface CompanyBadgeProps {
  companyName: string;
  countryFlag: string;
  country: string;
}

const BuildingIcon = () => (
  <svg
    width="20"
    height="21"
    viewBox="0 0 20 21"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g clipPath="url(#clip0_46_16313)">
      <path
        d="M19.375 19.0444H19.0625V8.73193C19.0625 8.64905 19.0296 8.56957 18.971 8.51096C18.9124 8.45236 18.8329 8.41943 18.75 8.41943H15.3125V1.54443C15.3125 1.46155 15.2796 1.38207 15.221 1.32346C15.1624 1.26486 15.0829 1.23193 15 1.23193H5C4.91712 1.23193 4.83763 1.26486 4.77903 1.32346C4.72042 1.38207 4.6875 1.46155 4.6875 1.54443V5.29443H1.25C1.16712 5.29443 1.08763 5.32736 1.02903 5.38596C0.970424 5.44457 0.9375 5.52405 0.9375 5.60693V19.0444H0.625C0.54212 19.0444 0.462634 19.0774 0.404029 19.136C0.345424 19.1946 0.3125 19.2741 0.3125 19.3569V20.2944C0.3125 20.3773 0.345424 20.4568 0.404029 20.5154C0.462634 20.574 0.54212 20.6069 0.625 20.6069H19.375C19.4579 20.6069 19.5374 20.574 19.596 20.5154C19.6546 20.4568 19.6875 20.3773 19.6875 20.2944V19.3569C19.6875 19.2741 19.6546 19.1946 19.596 19.136C19.5374 19.0774 19.4579 19.0444 19.375 19.0444Z"
        fill="#828282"
      />
      <path
        d="M4.0625 6.23193H2.1875C2.10462 6.23193 2.02513 6.26486 1.96653 6.32346C1.90792 6.38207 1.875 6.46155 1.875 6.54443V8.41943C1.875 8.50231 1.90792 8.5818 1.96653 8.6404C2.02513 8.69901 2.10462 8.73193 2.1875 8.73193H4.0625C4.14538 8.73193 4.22487 8.69901 4.28347 8.6404C4.34208 8.5818 4.375 8.50231 4.375 8.41943V6.54443C4.375 6.46155 4.34208 6.38207 4.28347 6.32346C4.22487 6.26486 4.14538 6.23193 4.0625 6.23193Z"
        fill="#828282"
      />
    </g>
    <defs>
      <clipPath id="clip0_46_16313">
        <rect
          width="20"
          height="20"
          fill="white"
          transform="translate(0 0.919434)"
        />
      </clipPath>
    </defs>
  </svg>
);

export const CompanyBadge: React.FC<CompanyBadgeProps> = ({
  companyName,
  countryFlag,
  country,
}) => {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1">
        <BuildingIcon />
        <div className="text-[#828282] text-sm leading-[18px]">
          {companyName}
        </div>
      </div>
      <div className="w-1 h-1 bg-[#333] rounded-sm" />
      <div className="flex items-center gap-1">
        <img
          src={countryFlag}
          alt={`${country} flag`}
          className="w-[16.08px] h-[16.08px]"
        />
        <div className="text-[#828282] text-sm leading-[18px]">{country}</div>
      </div>
    </div>
  );
};
