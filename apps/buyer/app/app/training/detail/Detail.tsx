'use client';
import { useQuery } from '@apollo/client';
import parse from 'html-react-parser';
import { GET_TUTORIAL_BY_ID } from 'apps/buyer/graphql/queries';
import { useSearchParams, useRouter } from 'next/navigation';
import React from 'react';
import '../trainingMod.css';

const Detail = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');

  const { data, refetch } = useQuery(GET_TUTORIAL_BY_ID, {
    variables: {
      getTutorialByIdId: id,
    },
  });

  const tutorialData = data?.getTutorialById?.data;
  const platforms = tutorialData?.platforms
    ? Array.isArray(tutorialData.platforms)
      ? tutorialData.platforms.join(', ')
      : tutorialData.platforms
    : 'N/A';

  const attachments = tutorialData?.attachments ?? [];

  const renderMedia = (item: any) => {
    if (!item?.url) {
      return null;
    }

    const extension = item?.url?.split('.')?.pop()?.toLowerCase();

    const Wrapper = ({ children }: { children: React.ReactNode }) => (
      <a
        href={item.url}
        className="training-attachment-card"
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>
    );

    if (item?.type?.startsWith('image')) {
      return (
        <Wrapper>
          <img
            alt={item?.name || 'Uploaded File'}
            src={item.url}
            className="training-attachment"
          />
        </Wrapper>
      );
    }

    if (item?.type?.startsWith('video')) {
      return (
        <Wrapper>
          <video controls className="training-attachment">
            <source src={item.url} />
          </video>
        </Wrapper>
      );
    }

    if (item?.type?.startsWith('audio')) {
      return (
        <Wrapper>
          <audio controls className="training-attachment">
            <source src={item.url} />
          </audio>
        </Wrapper>
      );
    }

    if (extension === 'doc' || extension === 'docx') {
      return (
        <Wrapper>
          <img
            alt={item?.name || 'Document'}
            src="https://cdn-icons-png.flaticon.com/512/3997/3997559.png"
            className="training-attachment"
          />
        </Wrapper>
      );
    }

    if (extension === 'pdf') {
      return (
        <Wrapper>
          <img
            alt={item?.name || 'Document'}
            src="https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png"
            className="training-attachment"
          />
        </Wrapper>
      );
    }

    return null;
  };

  return (
    <div className="training-detail-page">
      <div className="training-detail-wrapper">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            marginBottom: '24px',
            gap: '12px',
          }}
        >
          <button
            type="button"
            onClick={() => router.back()}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '24px',
              height: '24px',
              border: 'none',
              background: 'none',
              padding: 0,
              cursor: 'pointer',
              color: '#1f2933',
            }}
            aria-label="Go back"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M19 12H5M5 12L12 19M5 12L12 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 600, color: '#1f2933' }}>
            Training Resources detail
          </h3>
        </div>

        <div className="training-detail-card">
          <div className="training-detail-card-title">
            {tutorialData?.title || 'N/A'}
          </div>

          <div className="training-detail-info">
            <div className="training-detail-info-row">
              <span className="training-detail-info-label">Platforms</span>
              <span className="training-detail-info-value">{platforms}</span>
            </div>
            <div className="training-detail-info-row">
              <span className="training-detail-info-label">Excerpt</span>
              <span className="training-detail-info-value">
                {tutorialData?.excerpt || 'N/A'}
              </span>
            </div>
            <div   className={`training-detail-info-row ${
    tutorialData?.description.length > 20 ? "training-detail-info-row--rich" : ""
  }`}>
              <span className="training-detail-info-label">Description</span>
              <span className="training-detail-info-value">
                {tutorialData?.description
                  ? parse(tutorialData.description)
                  : 'N/A'}
              </span>
            </div>
         
          </div>
        </div>

        <div className="training-detail-card">
          <div className="training-detail-card-header training-detail-card-header--compact">
            <h3 className="training-detail-section-title">Attachments</h3>
          </div>
          {attachments.length > 0 ? (
            <div className="training-attachments-list">
              {attachments.map((item: any) => (
                <React.Fragment key={item?.id || item?.url}>
                  {renderMedia(item)}
                </React.Fragment>
              ))}
            </div>
          ) : (
            <p className="training-detail-empty">No attachment found!</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Detail;
