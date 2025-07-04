'use client';
import { useQuery } from '@apollo/client';
import parse from 'html-react-parser';
import Breadcrumb from 'apps/buyer/components/breadcrumb/breadcrumb';
import { GET_TUTORIAL_BY_ID } from 'apps/buyer/graphql/queries';
import { useSearchParams } from 'next/navigation';
import React from 'react';

const Detail = () => {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');

  const { data, refetch } = useQuery(GET_TUTORIAL_BY_ID, {
    variables: {
      getTutorialByIdId: id,
    },
  });

  const tutorialData = data?.getTutorialById?.data;

  const stripHtmlTags = (html: string) => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  };

  const RenderMedia = (item: any) => {
    return (
      <>
        <div className="mb-6">
          {item?.type?.startsWith('image') ? (
            <div className="position-relative">
              <a
                href={(item as any)?.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  alt="Uploaded File"
                  src={(item as any)?.url}
                  className="training-attachment"
                />
              </a>
            </div>
          ) : item?.type?.startsWith('video') ? (
            <div className="position-relative">
              <a
                href={(item as any)?.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <video height={100} controls className="training-attachment">
                  <source src={(item as any)?.url} />
                </video>
              </a>
            </div>
          ) : item?.type?.startsWith('audio') ? (
            <div className="position-relative">
              <a
                href={(item as any)?.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <audio controls className="training-attachment">
                  <source src={(item as any)?.url} />
                </audio>
              </a>
            </div>
          ) : item?.url?.split('.')?.pop()?.toLowerCase() === 'doc' ? (
            <div className="position-relative">
              <a
                href={(item as any)?.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  alt="Document"
                  src="https://cdn-icons-png.flaticon.com/512/3997/3997559.png"
                  className="training-attachment"
                />
              </a>
            </div>
          ) : item?.url?.split('.')?.pop()?.toLowerCase() === 'pdf' ? (
            <div className="position-relative">
              <a
                href={(item as any)?.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  alt="Document"
                  src="https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png"
                  className="training-attachment"
                />
              </a>
            </div>
          ) : null}
        </div>
      </>
    );
  };
  return (
    <>
      <div className="container-fluid mt-5 mb-5 bg-white">
        <Breadcrumb
          items={[
            { label: 'Training Resources', href: '/app/training' },
            { label: 'View Detail' },
          ]}
        />
        <h3>{tutorialData?.title || 'N/A'}</h3>
        {tutorialData?.thumbnail?.url && (
          <div className="mt-4">
            <h5>Thumbnail</h5>
            <img
              width={100}
              height={100}
              className="img-fluid object-fit d-block"
              src={tutorialData?.thumbnail?.url}
              alt="thumbnail"
            />
          </div>
        )}
        <div className="d-flex align-items-center mt-2">
          <h5 className="me-4">Platforms:</h5>
          <span className="mb-1">
            {tutorialData?.platforms
              ? Array.isArray(tutorialData?.platforms)
                ? tutorialData?.platforms?.join(', ')
                : tutorialData?.platforms
              : 'N/A'}
          </span>
        </div>
        <div>
          <h5>Excerpt</h5>
          <span>{tutorialData?.excerpt || 'N/A'}</span>
        </div>
        <h4 className="mt-4">Description</h4>
        <p>{tutorialData?.description && parse(tutorialData?.description)}</p>
        <h4>Attachments</h4>
        <div className="d-flex flex-column py-2 gap-2">
          <div className="mt-2 d-flex gap-2 ps-3">
            {tutorialData?.attachments?.length > 0
              ? tutorialData?.attachments?.map((item: any) => RenderMedia(item))
              : 'No attachment found!'}
          </div>
        </div>
      </div>
    </>
  );
};

export default Detail;
