'use client';
import { BACK_ICON } from 'libs/shared/new-rfq/assets';
import { SkeletonBone } from '@wtx/shared/ui';
import './common.css';
import { useRouter } from 'next/navigation';

export const TopHeader = ({
  title,
  count,
  backoption,
  loading = false,
}: {
  title?: string;
  count?: number;
  backoption?: boolean;
  /** While true, the count is shown as a shimmer placeholder (no layout shift). */
  loading?: boolean;
}) => {
  const router = useRouter();
  return (
    <div className="top-header-section">


      {backoption && (
        <div className="cursor-pointer" onClick={() => router.back()}>
          <img
            src={BACK_ICON.src}
            alt="back"
            className="top-header-back-icon"
          />
        </div>
        // ) : (
        //   count && (
        //     <div className="top-header-title"></div>
        //   )
        // )
      )}
      <div className="top-header-title">
        {loading ? (
          <>
            <SkeletonBone
              width={28}
              height={22}
              radius={6}
              style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 8 }}
            />
            {title}
          </>
        ) : (
          <>{count ? count : ''} {title}</>
        )}
      </div>

    </div>
  );
};
