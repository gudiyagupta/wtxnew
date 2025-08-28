'use client';
// third party
import { useState } from 'react';
import parse from 'html-react-parser';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
// custom
import TableHeader from 'apps/seller/components/table-header/TableHeader';
import { trackMixpanelEvent } from 'apps/seller/utils';
import {
  TRACK_TRAINING_FILTER,
  TRACK_TRAINING_SEARCH,
} from 'apps/seller/constants';
import { WTX_LOGO } from 'apps/seller/assets';
// api
import { GET_TRAINING_LIST } from 'apps/seller/graphql/queries/training';
// css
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
        platforms:'WEB_APP'
      },
    },
    // fetchPolicy: 'network-only',
  });
  const tutorials = data?.getTutorialDetails?.data;
  return (
    <>
      <div className="container mt-4 mb-4 bg-white">
        <div className="w-100">
          <div className="d-flex justify-content-between align-items-center w-100 ">
            <div className="mt-3">
              <div className="tb-title">Training Management</div>
            </div>

            <div className="w-100 w-sm-75 mt-3">
              <div className="w-100">
              <TableHeader
                searchParam={searchParam}
                setSearchParam={setSearchParam}
                searchPlaceholder="Search Training by Title"
                selectFilter={selectFilter}
                setSelectFilter={setSelectFilter}
                filterPlaceholder="latest to oldest"
                filterOptions={['latest to oldest', 'oldest to latest']}
                onSearchAction={(data: any) => {
                  trackMixpanelEvent(TRACK_TRAINING_SEARCH, {
                    keyword: data,
                  });
                }}
                onFilterAction={(data: any) => {
                  trackMixpanelEvent(TRACK_TRAINING_FILTER, {
                    filter: data,
                  });
                }}
              />
            </div>
            </div>
          </div>

          <hr />

          <Spinner show={loading}>
            <div className="tutorial-list row">
              {tutorials?.length > 0 ? (
                <>
                  {tutorials?.map((tutorial: any, index: number) => {
                    return (
                      <div key={index} className="col-12 mb-4">
                        <div className="training-card">
                          <div className="training-image-container">
                            {tutorial?.thumbnail ? (
                              <img
                                src={tutorial?.thumbnail?.url}
                                alt="Thumbnail"
                                style={{objectFit:"contain"}}
                                className="training-image"
                              />
                            ) : (
                              <img
                                src={WTX_LOGO}
                                alt="Default"
                                style={{objectFit:"contain"}}
                                className="training-image"
                              />
                            )}
                          </div>
                          <div className="training-content">
                            <div>
                              <h3 className="training-title">{tutorial?.title}</h3>
                              <p className="training-excerpt">{tutorial?.excerpt || 'No description available'}</p>
                            </div>
                            <button
                              onClick={() => {
                                window.location.href = `/app/training/detail?id=${tutorial?.id}`;
                              }}
                              className="training-button"
                            >
                              Read More
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </>
              ) : (
                <>
                  <div className="col-12">
                    <div className="text-center mt-5">
                      <h3>No Training Resources Found</h3>
                      <p className="text-muted">Check back later for new training content.</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </Spinner>
        </div>
      </div>
    </>
  );
};

export default Training;