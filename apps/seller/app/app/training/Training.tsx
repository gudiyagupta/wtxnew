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
        platforms: 'WEB_APP',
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
                searchPlaceholder="Search Training by Title"
                SearchValue={searchParam}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  const value = e.target.value;
                  setSearchParam(value);
                  trackMixpanelEvent(TRACK_TRAINING_SEARCH, {
                    keyword: value,
                  });
                }}
                dropdown={true}
                statusOptions={['Latest to Oldest', 'Oldest to Latest']}
                handleChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                  const value = e.target.value;
                  setSelectFilter(value);
                  trackMixpanelEvent(TRACK_TRAINING_FILTER, {
                    filter: value,
                  });
                }}
                isCalendar={false}
                selctedTabIndex={0}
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
  <div className="card border-0 shadow-sm h-100">
    <div className="row g-0 align-items-center">
      {/* Image Section */}
      <div className="col-md-4 col-12 text-center p-3">
        {tutorial?.thumbnail ? (
          <img
            src={tutorial?.thumbnail?.url}
            alt="Thumbnail"
            className="img-fluid"
            style={{ objectFit: "contain", maxHeight: "200px" }}
          />
        ) : (
          <img
            src={WTX_LOGO}
            alt="Default"
            className="img-fluid"
            style={{ objectFit: "contain", maxHeight: "200px" }}
          />
        )}
      </div>

      {/* Content Section */}
      <div className="col-md-8 col-12 d-flex flex-column justify-content-between p-3">
        <div>
          <h3 className="h5 fw-bold">{tutorial?.title}</h3>
          <p className="text-muted mb-2">
            {tutorial?.excerpt || "No description available"}
          </p>
        </div>
        <button
          onClick={() => {
            window.location.href = `/app/training/detail?id=${tutorial?.id}`;
          }}
          className="training-button mt-2 align-self-start"
        >
          Read More
        </button>
      </div>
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