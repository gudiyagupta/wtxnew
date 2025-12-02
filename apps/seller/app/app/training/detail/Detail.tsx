'use client';
import { useQuery } from '@apollo/client';
import parse from 'html-react-parser';
import { GET_TUTORIAL_BY_ID } from 'apps/seller/graphql/mutation/trainingModule';
import { useRouter, useSearchParams } from 'next/navigation';
import React from 'react';
import { Spinner } from '@wtx/shared/ui';
import { BACK_ARROW_ICON } from 'apps/seller/assets';
import '../training.css';

const Detail = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get('id');

  const { data, loading } = useQuery(GET_TUTORIAL_BY_ID, {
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
    <>
      <Spinner show={loading}>
        <div className="training-detail-page">
          <div className="training-detail-wrapper">
            <div className="training-detail-header">
              <button
                type="button"
                aria-label="Back to Training Resources"
                className="training-detail-back-button"
                onClick={() => router.push('/app/training')}
              >
                <img src={BACK_ARROW_ICON.src ?? BACK_ARROW_ICON} alt="Back" />
              </button>
              <h2 className="training-detail-heading">
                Training Resources Detail
              </h2>
            </div>

            <div className="training-detail-card training-detail-card--main">
              <div className="training-detail-card-head">
                <div className="training-detail-card-title">
                  {tutorialData?.title || 'N/A'}
                </div>
                <div className="training-detail-divider" />
                {tutorialData?.thumbnail?.url && (
                  <div className="training-detail-info-row training-detail-thumbnail">
                    <span className="training-detail-info-label">
                      Thumbnail
                    </span>
                    <img
                      src={tutorialData.thumbnail.url}
                      alt="thumbnail"
                      className="training-detail-thumbnail-img"
                    />
                  </div>
                )}
                <div className="training-detail-info-row">
                  <span className="training-detail-info-label">Platforms</span>
                  <span className="training-detail-info-value">
                    {platforms}
                  </span>
                </div>
                <div className="training-detail-info-row">
                  <span className="training-detail-info-label">Excerpt</span>
                  <span className="training-detail-info-value">
                    {tutorialData?.excerpt || 'N/A'}
                  </span>
                </div>
                <div
                  className={`training-detail-info-row ${
                    tutorialData?.description?.length > 20
                      ? 'training-detail-info-row--rich'
                      : ''
                  }`}
                >
                  <span className="training-detail-info-label">
                    Description
                  </span>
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
      </Spinner>
    </>
  );
};

export default Detail;
