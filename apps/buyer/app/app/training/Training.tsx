'use client';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import TableHeader from 'apps/buyer/components/table-header/TableHeader';
import { GET_TRAINING_LIST } from 'apps/buyer/graphql/queries';
import React, { useEffect, useState } from 'react';
import parse from 'html-react-parser';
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
      },
    },
    // fetchPolicy: 'network-only',
  });
  useEffect(() => {
    trackMixpanelEvent(BUYER_TRAINING_MANAGEMENT_VIEWLIST);
  }, []);
  const tutorials = data?.getTutorialDetails?.data;
  return (
    <>
      <div className="container mt-4 mb-4 bg-white">
        <div className="w-100">
          <div className="d-flex justify-content-between align-items-center w-100">
            <div>
              <div className="tb-title">Training Resources</div>
            </div>

            <div className="w-100 w-sm-75">
              <TableHeader
                dropdown={true}
                statusOptions={['Latest to Oldest', 'Oldest to Latest']}
                searchPlaceholder="Search By Title"
                onChange={(e: any) => {
                  setSearchParam(e.target.value);
                }}
                handleChange={(e: any) => {setSelectFilter(e.target.value)
                  trackMixpanelEvent(BUYER_TRAINING_MANAGEMENT_FILTER,{
                    filterKeyword:e.target.value
                  })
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

                    return (
                      <div
                        className={`tutorial-card ${'card-left'}`}
                        key={tutorial?.id}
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
                              trackMixpanelEvent(
                                BUYER_TRAINING_MANAGEMENT_VIEW_DETAIL,
                                {
                                  tutorialId: tutorial?.id,
                                }
                              );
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
