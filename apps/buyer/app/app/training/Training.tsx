'use client';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import TableHeader from 'apps/buyer/components/table-header/TableHeader';
import { GET_TRAINING_LIST } from 'apps/buyer/graphql/queries';
import React, { useState } from 'react';
import './trainingMod.css';

const Training = () => {
  const [searchParam, setSearchParam] = useState<string>('');
  const [selectFilter, setSelectFilter] = useState<any>('all');
  const [open, setOpen] = useState(false);

  const { data, loading } = useQuery(GET_TRAINING_LIST, {
    variables: {
      filter: {
        title: searchParam,
        // StartDate: null,
        // EndDate: null,
        training_type: 'SELLER',
        orderBy:
          selectFilter === 'latest to oldest' ? 'DESCENDING' : 'ASCENDING',
        isPublished: true,
      },
    },
    // fetchPolicy: 'network-only',
  });
  const tutorials = data?.getTutorialDetails?.data;

  const stripHtmlTags = (html: string) => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  };

  const RenderMedia = (item: any) => {
    switch (item?.type) {
      case 'image':
        return (
          <a href={item?.url} target="_blank">
            <img
              alt="product_image"
              src={item?.url}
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
        );
      case 'video':
        return (
          <a href={item?.url} target="_blank">
            <video
              // autoPlay
              controls
              muted
              loop
              poster="https://via.placeholder.com/300x200?text=Video+Thumbnail"
              className="d-block "
              style={{
                width: '300px',
                height: '200px',
                borderRadius: '10px',
                border: '1px solid black',
              }}
            >
              <source src={item?.url} type="video/mp4" />
            </video>
          </a>
        );
      case 'audio':
        return (
          <a href={item?.url} target="_blank">
            <audio
              controls
              style={{
                width: '300px',
                height: '50px',
                borderRadius: '10px',
                border: '1px solid black',
              }}
            >
              <source src={item?.url} type="audio/mp3" />
            </audio>
          </a>
        );
      case 'application/pdf':
        return (
          <a href={item?.url} target="_blank">
            <img
              alt="product_image"
              src={
                'https://stormwater.pca.state.mn.us/images/8/8d/Pdf_image.png'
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
        );
      default:
        return (
          <a href={item?.url} target="_blank" className="mb-2">
            <img
              alt="product_image"
              src={'https://cdn-icons-png.flaticon.com/512/3997/3997559.png'}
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
        );
    }
  };
  return (
    <>
      <div className="container mt-4 mb-4 bg-white">
        <div className="w-100">
          <TableHeader
            dropdown={true}
            statusOptions={['Select', 'Latest to Oldest', 'Oldest to Latest']}
            searchPlaceholder="Search By Title"
            onChange={(e: any) => {
              setSearchParam(e.target.value);
            }}
            handleChange={(e: any) => setSelectFilter(e.target.value)}
          />
          <Spinner show={loading}>
            <div className="tutorial-list">
              {tutorials?.map((tutorial: any, index: any) => {
                const videoAttachment = tutorial?.attachments?.find(
                  (attachment: any) => attachment?.type === 'video'
                );
                const attachmentToRender =
                  videoAttachment || tutorial?.attachments[0];

                return (
                  <div
                    className={`tutorial-card ${
                      index % 2 === 0 ? 'card-left' : 'card-right'
                    }`}
                    key={index}
                  >
                    {index % 2 === 0 && (
                      <div className="attachment-container">
                        {attachmentToRender && (
                          <div>{RenderMedia(attachmentToRender)}</div>
                        )}
                      </div>
                    )}
                    <div className="text-container">
                      <h3>{tutorial?.title}</h3>
                      <p>{stripHtmlTags(tutorial?.description)}</p>
                      <p
                        onClick={() => {
                          window.location.href = `/app/training/detail?id=${tutorial?.id}`;
                        }}
                        className="see-more"
                      >
                        See More
                      </p>
                    </div>
                    {index % 2 !== 0 && (
                      <div className="attachment-container">
                        {attachmentToRender && (
                          <div>{RenderMedia(attachmentToRender)}</div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Spinner>
        </div>
      </div>
    </>
  );
};

export default Training;
