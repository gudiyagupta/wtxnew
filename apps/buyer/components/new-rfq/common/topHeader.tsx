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
      {/*
        Two stable sibling spans that are NEVER swapped out. The title lives in
        its own span that React mounts once and never reconciles again (its prop
        is constant), so Google Translate is free to rewrite its text node
        without React later trying to remove/re-add it. Because the translate DOM
        guard turns those removals into no-ops, reconciling a translated title
        would otherwise leave the old node behind next to a fresh one — the
        "Active OrdersActive Orders" duplicate. Only the count slot toggles
        between skeleton / number / empty; the count is marked translate="no"
        since numbers don't need translating.
      */}
      <div className="top-header-title">
        <span
          className="top-header-count"
          translate="no"
          style={{ marginRight: loading || count ? 8 : 0 }}
        >
          {loading ? (
            <SkeletonBone
              width={28}
              height={22}
              radius={6}
              style={{ display: 'inline-block', verticalAlign: 'middle' }}
            />
          ) : (
            count || null
          )}
        </span>
        <span>{title}</span>
      </div>

    </div>
  );
};
