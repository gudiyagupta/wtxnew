'use client';
import { ChangeEvent, useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import { TableHeader } from '@wtx/shared/ui';
import { motion, AnimatePresence } from 'framer-motion';
import { GET_TRAINING_LIST } from 'apps/buyer/graphql/queries';
import { cardVariants, gridContainerVariants, zeroResultsVariants } from 'apps/buyer/utils/motionVariants';
import './trainingMod.css';
import {
  BUYER_TRAINING_MANAGEMENT_FILTER,
  BUYER_TRAINING_MANAGEMENT_VIEW_DETAIL,
  BUYER_TRAINING_MANAGEMENT_VIEWLIST,
} from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';

const Training = () => {
  const [searchParam, setSearchParam] = useState<string>('');
  const [selectFilter, setSelectFilter] = useState<any>('latest to oldest');
  const [hasFetched, setHasFetched] = useState(false);

  const { data, loading } = useQuery(GET_TRAINING_LIST, {
    variables: {
      filter: {
        title: searchParam,
        training_type: 'BUYER',
        orderBy:
          selectFilter === 'latest to oldest' ? 'DESCENDING' : 'ASCENDING',
        isPublished: true,
        platforms: 'WEB_APP',
      },
    },
    onCompleted: () => setHasFetched(true),
    onError: () => setHasFetched(true),
  });
  useEffect(() => {
    trackMixpanelEvent(BUYER_TRAINING_MANAGEMENT_VIEWLIST);
  }, []);
  const tutorials = data?.getTutorialDetails?.data;
  const handleSearch = (value: string) => {
    setSearchParam(value);
  };

  return (
    <>
      <style>{`
        @keyframes buyerTrainingShimmer {
          0%   { background-position: -1200px 0; }
          100% { background-position:  1200px 0; }
        }
      `}</style>
      <div className="training-wrapper">
        <div className="training-header">
          <h1 className="training-title">Training Resources</h1>
        </div>

        <div className="training-header-separator" />

        <div className="training-search">
          <TableHeader
            dropdown
            statusOptions={['Latest to Oldest', 'Oldest to Latest']}
            searchPlaceholder="Search training by title"
            handleChange={(e: ChangeEvent<HTMLSelectElement>) => {
              const filterKeyword = e.target.value;
              setSelectFilter(filterKeyword);
              trackMixpanelEvent(BUYER_TRAINING_MANAGEMENT_FILTER, {
                filterKeyword,
              });
            }}
            setSearch={handleSearch}
          />
        </div>

        <AnimatePresence mode="wait">
          {loading || !hasFetched ? (
            <motion.div
              key="training-loading"
              className="training-table"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              {[0, 1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  className="training-row"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, delay: i * 0.06, ease: [0.0, 0.0, 0.2, 1] }}
                >
                  <div className="training-row-info">
                    <div className="training-row-thumb" style={{ background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)', backgroundSize: '1200px 100%', animation: 'buyerTrainingShimmer 1.4s ease-in-out infinite', border: 'none' }} />
                    <div className="training-row-text" style={{ flex: 1 }}>
                      <div style={{ height: 14, width: '55%', borderRadius: 6, background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)', backgroundSize: '1200px 100%', animation: 'buyerTrainingShimmer 1.4s ease-in-out infinite', marginBottom: 10 }} />
                      <div style={{ height: 11, width: '80%', borderRadius: 6, background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)', backgroundSize: '1200px 100%', animation: 'buyerTrainingShimmer 1.4s ease-in-out infinite', marginBottom: 6 }} />
                      <div style={{ height: 11, width: '60%', borderRadius: 6, background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)', backgroundSize: '1200px 100%', animation: 'buyerTrainingShimmer 1.4s ease-in-out infinite' }} />
                    </div>
                  </div>
                  <div style={{ width: 90, height: 38, borderRadius: 10, background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)', backgroundSize: '1200px 100%', animation: 'buyerTrainingShimmer 1.4s ease-in-out infinite', flexShrink: 0 }} />
                </motion.div>
              ))}
            </motion.div>
          ) : tutorials?.length > 0 ? (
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
                          src={
                            imageAtatchment?.url
                              ? imageAtatchment?.url
                              : 'https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png'
                          }
                          onError={(e) => {
                            e.currentTarget.src = 'https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png';
                          }}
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
                          trackMixpanelEvent(
                            BUYER_TRAINING_MANAGEMENT_VIEW_DETAIL,
                            {
                              tutorialId: tutorial?.id,
                            }
                          );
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
      </div>
    </>
  );
};

export default Training;
