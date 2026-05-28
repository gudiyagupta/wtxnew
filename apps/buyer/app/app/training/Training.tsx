'use client';
import { ChangeEvent, useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import { TableHeader } from '@wtx/shared/ui';
import { motion, AnimatePresence } from 'framer-motion';
import { GET_TRAINING_LIST } from 'apps/buyer/graphql/queries';
import { SkeletonGrid } from 'apps/buyer/components/skeletons/SkeletonCard';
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
    // fetchPolicy: 'network-only',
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

        {loading ? (
          <SkeletonGrid count={6} />
        ) : (
          <AnimatePresence mode="wait">
            <div className="training-table">
              {tutorials?.length > 0 ? (
                <motion.div
                  key="training-list"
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
                  No training resources found.
                </motion.div>
              )}
            </div>
          </AnimatePresence>
        )}
      </div>
    </>
  );
};

export default Training;
