'use client';
// third party
import { useState } from 'react';
import parse from 'html-react-parser';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
// custom
import TableHeader from 'apps/seller/components/table-header/TableHeader';
import { trackMixpanelEvent } from 'apps/seller/utils';
import { TRACK_TRAINING_FILTER, TRACK_TRAINING_SEARCH } from 'apps/seller/constants';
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
              <TableHeader
                dropdown={true}
                statusOptions={['Latest to Oldest', 'Oldest to Latest']}
                searchPlaceholder="Search By Title"
                onChange={(e: any) => {
                  setSearchParam(e?.target?.value);
                  // track mixpanel event
                  trackMixpanelEvent(TRACK_TRAINING_SEARCH);
                }}
                handleChange={(e: any) => {
                  setSelectFilter(e?.target?.value);
                  // track mixpanel event
                  trackMixpanelEvent(TRACK_TRAINING_FILTER);
                }}
              />
            </div>
          </div>

          <hr />

          <Spinner show={loading}>
            <div className="tutorial-list">
              {tutorials?.length > 0 ? (
                <>
                  {tutorials?.map((tutorial: any, index: any) => {
                    const imageAtatchment = tutorial?.attachments?.find(
                      (attachment: any) => attachment?.type === 'image'
                    );

                    console.log('imageAtatchment', imageAtatchment);
                    return (
                      <div
                        className={`tutorial-card ${'card-left'}`}
                        key={index}
                      >
                        <div className="attachment-container">
                          <div>
                            <a
                              href={
                                imageAtatchment
                                  ? imageAtatchment?.url
                                  : 'https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png'
                              }
                              target="_blank"
                            >
                              <img
                                alt="product_image"
                                src={
                                  imageAtatchment
                                    ? imageAtatchment?.url
                                    : 'https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png'
                                }
                                height={200}
                                width={300}
                                style={{
                                  cursor: 'pointer',
                                  objectFit: 'contain',
                                  borderRadius: 10,
                                  border: '1px solid black',
                                }}
                              />
                            </a>
                          </div>
                        </div>

                        <div className="text-container">
                          <h3>{tutorial?.title}</h3>
                          <p>
                            {tutorial?.description &&
                              parse(tutorial?.description?.slice(0, 150))}
                          </p>
                          <p
                            onClick={() => {
                              window.location.href = `/app/training/detail?id=${tutorial?.id}`;
                            }}
                            className="see-more"
                          >
                            See More
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </>
              ) : (
                <>
                  <h3 className="text-center mt-5">Data Not Found!</h3>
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
