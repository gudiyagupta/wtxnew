'use client';
import { BACK_ICON } from 'libs/shared/new-rfq/assets';
import './common.css';
import { useRouter } from 'next/navigation';

export const TopHeader = ({
  title,
  count,
  backoption,
}: {
  title?: string;
  count?: number;
  backoption?: boolean;
}) => {
  const router = useRouter();
  return (
    <div className={`top-header-section ${backoption ? 'gap-4' : 'gap-2'}`}>
      

      {backoption ? (
        <div className="cursor-pointer" onClick={() => router.back()}>
          <img
            src={BACK_ICON.src}
            alt="back"
            className="top-header-back-icon"
          />
        </div>
      ) : (
        <div className="top-header-title">{count}</div>
      )}
      <div className="top-header-title">{title}</div>
    
    </div>
  );
};
