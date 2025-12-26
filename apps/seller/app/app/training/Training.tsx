'use client';
import { useState } from 'react';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import TableHeader from 'apps/seller/components/table-header/TableHeader';
import { trackMixpanelEvent } from 'apps/seller/utils';
import { TRACK_TRAINING_FILTER, TRACK_TRAINING_SEARCH } from 'apps/seller/constants';
import { WTX_LOGO } from 'apps/seller/assets';
import { GET_TRAINING_LIST } from 'apps/seller/graphql/queries/training';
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

        <Spinner show={loading}>
          <div className="training-table">
            {tutorials?.length > 0 ? (
              tutorials?.map((tutorial: any) => {
                const imageAtatchment = tutorial?.thumbnail;
                console.log(tutorial)
                return (
                  <div className="training-row " key={tutorial?.id}>
                    <div className="training-row-info">
                      <div className="training-row-thumb">
                        <img
                          alt="training_thumbnail"
                          src={
                            imageAtatchment?.url
                              ? imageAtatchment?.url
                              : WTX_LOGO
                          }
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
                      <button
                        type="button"
                        onClick={() => {
                          window.location.href = `/app/training/detail?id=${tutorial?.id}`;
                        }}
                      >
                        Read more
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="training-empty">No training resources found.</div>
            )}
          </div>
        </Spinner>
      </div>
    </>
  );
};

export default Training;
