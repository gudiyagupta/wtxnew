'use client';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import { GET_TRAINING_LIST } from 'apps/ppd/graphql/queries';
import { TableHeader } from '@wtx/shared/ui';
import React, { useEffect, useState } from 'react';
import './trainingModule.css';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import {
  PPD_TRAINING_MANAGEMENT_FILTER,
  PPD_TRAINING_MANAGEMENT_VIEW_DETAIL,
  PPD_TRAINING_MANAGEMENT_VIEWLIST,
} from 'apps/ppd/constants/mix_panel_constant';

const Training = () => {
  const [searchParam, setSearchParam] = useState<string>('');
  const [selectFilter, setSelectFilter] = useState<any>('latest to oldest');
  const [isSearch, setSearch] = useState('');

  const { data, loading } = useQuery(GET_TRAINING_LIST, {
    variables: {
      filter: {
        title: isSearch,
        training_type: 'PPD',
        orderBy:
          selectFilter === 'latest to oldest' ? 'DESCENDING' : 'ASCENDING',
        isPublished: true,
        platforms: 'WEB_APP',
      },
    },
    // fetchPolicy: 'network-only',
  });
  const tutorials = data?.getTutorialDetails?.data;
  useEffect(() => {
    trackMixpanelEvent(PPD_TRAINING_MANAGEMENT_VIEWLIST);
  }, []);
  return (
    <>
      <div className="container mt-4 mb-4 bg-white">
        <div className="w-100">
          <div className="d-flex justify-content-between align-items-center w-100 ">
            <div className="mt-3">
              <div className="tb-title">Training Management</div>
            </div>

            <div className="w-100 w-sm-75 mt-3">
              <TableHeader
                dropdown={true}
                statusOptions={['Latest to Oldest', 'Oldest to Latest']}
                searchPlaceholder="Search By Title"
                onChange={(e: any) => {
                  setSearchParam(e.target.value);
                }}
                handleChange={(e: any) => {
                  setSelectFilter(e.target.value);
                  trackMixpanelEvent(PPD_TRAINING_MANAGEMENT_FILTER, {
                    value: e.target.value,
                  });
                }}
                setSearch={setSearch}
              />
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
            src='https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png'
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
         className="btn btn-dark text-white w-auto w-md-25"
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
