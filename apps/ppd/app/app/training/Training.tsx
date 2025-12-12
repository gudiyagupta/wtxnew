'use client';
import { useQuery } from '@apollo/client';
import { Spinner, TableHeader } from '@wtx/shared/ui';
import { ChangeEvent, useEffect, useState } from 'react';
import { GET_TRAINING_LIST } from 'apps/ppd/graphql/queries';
import './training.css';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import { WTX_LOGO_URL } from 'apps/ppd/utils/constants';
import {
  PPD_TRAINING_MANAGEMENT_FILTER,
  PPD_TRAINING_MANAGEMENT_VIEWLIST,
} from 'apps/ppd/constants/mix_panel_constant';

const Training = () => {
  const [selectFilter, setSelectFilter] = useState<any>('latest to oldest');
  const [searchTitle, setSearchTitle] = useState('');

  const { data, loading } = useQuery(GET_TRAINING_LIST, {
    variables: {
      filter: {
        title: searchTitle,
        training_type: 'PPD',
        orderBy:
          selectFilter === 'latest to oldest' ? 'DESCENDING' : 'ASCENDING',
        isPublished: true,
        platforms: 'WEB_APP',
      },
    },
  });

  const tutorials = data?.getTutorialDetails?.data;

  useEffect(() => {
    trackMixpanelEvent(PPD_TRAINING_MANAGEMENT_VIEWLIST);
  }, []);

  const handleSearch = (value: string) => {
    setSearchTitle(value);
  };

  return (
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
            const value = e.target.value;
            setSelectFilter(value);
            trackMixpanelEvent(PPD_TRAINING_MANAGEMENT_FILTER, {
              value,
            });
          }}
          setSearch={handleSearch}
        />
      </div>

      <Spinner show={loading}>
        <div className="training-table">
          {tutorials?.length > 0 ? (
            tutorials.map((tutorial: any) => {
              const imageAttachment = tutorial?.thumbnail;
              const imageUrl = imageAttachment?.url || WTX_LOGO_URL;

              return (
                <div className="training-row" key={tutorial?.id}>
                  <div className="training-row-info">
                    <div className="training-row-thumb">
                      <img
                        alt="training_thumbnail"
                        src={imageUrl}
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
  );
};

export default Training;
