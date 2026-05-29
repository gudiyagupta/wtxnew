'use client';
import { useState } from 'react';
import { useQuery } from '@apollo/client';
import { motion, AnimatePresence } from 'framer-motion';
import TableHeader from 'apps/seller/components/table-header/TableHeader';
import { trackMixpanelEvent } from 'apps/seller/utils';
import { TRACK_TRAINING_FILTER, TRACK_TRAINING_SEARCH } from 'apps/seller/constants';
import { WTX_LOGO } from 'apps/seller/assets';
import { GET_TRAINING_LIST } from 'apps/seller/graphql/queries/training';
import { cardVariants, gridContainerVariants, zeroResultsVariants } from 'apps/seller/utils/motionVariants';
import './training.css';

const Training = () => {
  const [searchParam, setSearchParam] = useState<string>('');
  const [selectFilter, setSelectFilter] = useState<any>('latest to oldest');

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
  });
  const tutorials = data?.getTutorialDetails?.data;

  return (
    <>
      <div className="training-wrapper">
        <div className="training-header">
          <h1 className="training-title">Training Resources</h1>
        </div>

        <div className="training-header-separator" />

        <div className="training-search">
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
        </div>

        <AnimatePresence mode="wait">
          {loading ? (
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
                  style={{ opacity: 0.5 }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 0.5, y: 0 }}
                  transition={{ duration: 0.18, delay: i * 0.06, ease: [0.0, 0.0, 0.2, 1] }}
                >
                  <div className="training-row-info">
                    <div className="training-row-thumb" style={{ background: 'linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%)', backgroundSize: '800px 100%', animation: 'shimmer 1.6s ease-in-out infinite', borderRadius: 8 }} />
                    <div className="training-row-text">
                      <div style={{ height: 14, width: '55%', borderRadius: 6, background: 'linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%)', backgroundSize: '800px 100%', animation: 'shimmer 1.6s ease-in-out infinite', marginBottom: 8 }} />
                      <div style={{ height: 10, width: '80%', borderRadius: 6, background: 'linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%)', backgroundSize: '800px 100%', animation: 'shimmer 1.6s ease-in-out infinite' }} />
                    </div>
                  </div>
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
              No training resources found.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export default Training;
