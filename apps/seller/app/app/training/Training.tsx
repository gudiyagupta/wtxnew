'use client';
import { useState } from 'react';
import { useQuery } from '@apollo/client';
import { motion, AnimatePresence } from 'framer-motion';
import TableHeader from 'apps/seller/components/table-header/TableHeader';
import { trackMixpanelEvent } from 'apps/seller/utils';
import { TRACK_TRAINING_FILTER, TRACK_TRAINING_SEARCH } from 'apps/seller/constants';
import { WTX_LOGO } from 'apps/seller/assets';
import { GET_TRAINING_LIST } from 'apps/seller/graphql/queries/training';
import { cardVariants, gridContainerVariants, zeroResultsVariants, pageEnterVariants, pageChildVariants, contentRevealVariants } from 'apps/seller/utils/motionVariants';
import './training.css';

const Training = () => {
  const [searchParam, setSearchParam] = useState<string>('');
  const [selectFilter, setSelectFilter] = useState<any>('latest to oldest');
  const [hasFetched, setHasFetched] = useState(false);

  const { data, loading } = useQuery(GET_TRAINING_LIST, {
    variables: {
      filter: {
        title: searchParam,
        training_type: 'SELLER',
        orderBy:
          selectFilter === 'latest to oldest' ? 'DESCENDING' : 'ASCENDING',
        isPublished: true,
        platforms: 'WEB_APP',
      },
    },
    onCompleted: () => setHasFetched(true),
    onError: () => setHasFetched(true),
  });
  const tutorials = data?.getTutorialDetails?.data;

  return (
    <>
      <motion.div
        className="training-wrapper"
        variants={pageEnterVariants}
        initial="hidden"
        animate="visible"
      >
        {/* 1. Page Title — first in reveal hierarchy */}
        <motion.div className="training-header" variants={pageChildVariants}>
          <h1 className="training-title">Training Resources</h1>
        </motion.div>

        <div className="training-header-separator" />

        {/* 2. Search/filter toolbar — second in reveal hierarchy */}
        <motion.div className="training-search" variants={pageChildVariants}>
          <TableHeader
            dropdown={true}
            statusOptions={['Latest to Oldest', 'Oldest to Latest']}
            searchPlaceholder="Search training by title"
            SearchValue={searchParam}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              const value = e.target.value;
              setSearchParam(value);
              trackMixpanelEvent(TRACK_TRAINING_SEARCH, { keyword: value });
            }}
            handleChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
              const value = e.target.value;
              setSelectFilter(value);
              trackMixpanelEvent(TRACK_TRAINING_FILTER, { filter: value });
            }}
            isCalendar={false}
            selctedTabIndex={0}
          />
        </motion.div>

        {/* 3. Primary data — content list with skeleton hydration */}
        <motion.div variants={pageChildVariants}>
        <AnimatePresence mode="wait">
          {loading || !hasFetched ? (
            /* Skeleton hydration: rows emerge with blur-to-clear */
            <motion.div
              key="training-loading"
              className="training-table"
              variants={contentRevealVariants}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, y: -4, filter: 'blur(1px)', transition: { duration: 0.2 } }}
            >
              {[0, 1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  className="training-row"
                  initial={{ opacity: 0, y: 12, scale: 0.995 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.32, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="training-row-info">
                    <div className="training-row-thumb" style={{ background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)', backgroundSize: '1200px 100%', animation: 'shimmer 1.4s ease-in-out infinite', border: 'none' }} />
                    <div className="training-row-text" style={{ flex: 1 }}>
                      <div style={{ height: 14, width: '55%', borderRadius: 6, background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)', backgroundSize: '1200px 100%', animation: 'shimmer 1.4s ease-in-out infinite', marginBottom: 10 }} />
                      <div style={{ height: 11, width: '80%', borderRadius: 6, background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)', backgroundSize: '1200px 100%', animation: 'shimmer 1.4s ease-in-out infinite', marginBottom: 6 }} />
                      <div style={{ height: 11, width: '60%', borderRadius: 6, background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)', backgroundSize: '1200px 100%', animation: 'shimmer 1.4s ease-in-out infinite' }} />
                    </div>
                  </div>
                  <div style={{ width: 90, height: 38, borderRadius: 10, background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)', backgroundSize: '1200px 100%', animation: 'shimmer 1.4s ease-in-out infinite', flexShrink: 0 }} />
                </motion.div>
              ))}
            </motion.div>
          ) : tutorials?.length > 0 ? (
            /* Content reveal: rows hydrate from skeleton positions with premium settling */
            <motion.div
              key="training-list"
              className="training-table"
              variants={gridContainerVariants}
              initial="hidden"
              animate="visible"
            >
              {tutorials?.map((tutorial: any, index: number) => {
                const imageAtatchment = tutorial?.thumbnail;
                return (
                  <motion.div
                    className="training-row"
                    key={tutorial?.id}
                    custom={index}
                    variants={cardVariants}
                    layout
                  >
                    <div className="training-row-info">
                      <div className="training-row-thumb">
                        <img
                          alt="training_thumbnail"
                          src={imageAtatchment?.url ? imageAtatchment?.url : WTX_LOGO}
                          onError={(e) => { e.currentTarget.src = WTX_LOGO as unknown as string; }}
                        />
                      </div>
                      <div className="training-row-text">
                        <p className="training-row-title">{tutorial?.title}</p>
                        {tutorial?.excerpt && (
                          <p className="training-row-desc">{tutorial?.excerpt}</p>
                        )}
                      </div>
                    </div>
                    <div className="training-row-action">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        transition={{ duration: 0.1 }}
                        onClick={() => {
                          window.location.href = `/app/training/detail?id=${tutorial?.id}`;
                        }}
                      >
                        Read more
                      </motion.button>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key="training-empty"
              className="training-empty"
              variants={zeroResultsVariants}
              initial="hidden"
              animate="visible"
            >
              <span className="training-empty__icon">📚</span>
              <p className="training-empty__title">
                {searchParam ? 'No results for your search' : 'No training resources yet'}
              </p>
              <p className="training-empty__sub">
                {searchParam
                  ? 'Try a different keyword or clear the search to browse all available resources.'
                  : 'Training materials will appear here once they are published. Check back soon.'}
              </p>
              {searchParam && (
                <motion.button
                  className="training-empty__action"
                  type="button"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: 0.12, ease: [0.0, 0.0, 0.2, 1] }}
                  onClick={() => setSearchParam('')}
                >
                  Clear search
                </motion.button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        </motion.div>
      </motion.div>
    </>
  );
};

export default Training;
