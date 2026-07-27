'use client';
import { useQuery } from '@apollo/client';
import { SkeletonBone } from '@wtx/shared/ui';
import parse from 'html-react-parser';
import { GET_TUTORIAL_BY_ID } from 'apps/buyer/graphql/queries';
import { BACK_ARROW_ICON } from 'apps/buyer/assets';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useState } from 'react';
import '../trainingMod.css';

const VideoCarousel = ({
  videos,
  renderMedia,
}: {
  videos: any[];
  renderMedia: (item: any) => React.ReactNode;
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const goPrev = () =>
    setActiveIndex((index) => (index === 0 ? videos.length - 1 : index - 1));
  const goNext = () =>
    setActiveIndex((index) => (index === videos.length - 1 ? 0 : index + 1));

  return (
    <div className="training-video-carousel">
      <div className="training-video-carousel-stage">
        <button
          type="button"
          aria-label="Previous video"
          className="training-video-carousel-nav training-video-carousel-nav--prev"
          onClick={goPrev}
        >
          &#8249;
        </button>
        <div className="training-video-carousel-slide">
          {renderMedia(videos[activeIndex])}
        </div>
        <button
          type="button"
          aria-label="Next video"
          className="training-video-carousel-nav training-video-carousel-nav--next"
          onClick={goNext}
        >
          &#8250;
        </button>
      </div>
      <div className="training-video-carousel-dots">
        {videos.map((video, index) => (
          <button
            key={video?.id || video?.url}
            type="button"
            aria-label={`Show video ${index + 1}`}
            className={`training-video-carousel-dot${
              index === activeIndex ? ' training-video-carousel-dot--active' : ''
            }`}
            onClick={() => setActiveIndex(index)}
          />
        ))}
      </div>
    </div>
  );
};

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
  const attachments = tutorialData?.attachments ?? [];
  const visibleAttachments = attachments.filter((item: any) => !!item?.url);
  // Videos are promoted above the description, right under the title; the
  // Attachments section below keeps whatever's left (photos, PDFs, docs, audio).
  const videoAttachments = visibleAttachments.filter((item: any) =>
    item?.type?.startsWith('video')
  );
  const otherAttachments = visibleAttachments.filter(
    (item: any) => !item?.type?.startsWith('video')
  );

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

  const videoAttachments = visibleAttachments.filter((item: any) =>
    item?.type?.startsWith('video')
  );
  const hasVideoCarousel = videoAttachments.length > 1;
  // When the carousel handles the videos, keep the grid for everything else.
  const gridAttachments = hasVideoCarousel
    ? visibleAttachments.filter((item: any) => !item?.type?.startsWith('video'))
    : visibleAttachments;

  if (loading) {
    return (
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
              <SkeletonBone width="55%" height={26} radius={8} />
              <div className="training-detail-divider" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
                <SkeletonBone width={120} height={14} />
                <SkeletonBone width="100%" height={13} />
                <SkeletonBone width="94%" height={13} />
                <SkeletonBone width="80%" height={13} />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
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

          {hasVideoCarousel && (
            <div className="training-detail-card training-detail-card--video">
              <VideoCarousel videos={videoAttachments} renderMedia={renderMedia} />
            </div>
          )}

          <div className="training-detail-card training-detail-card--main">
            <div className="training-detail-card-head">
              <div className="training-detail-card-title">
                {tutorialData?.title || 'N/A'}
              </div>

              {videoAttachments.length > 0 && (
                <div className="training-attachments-list training-detail-video-list">
                  {videoAttachments.map((item: any) => (
                    <React.Fragment key={item?.id || item?.url}>
                      {renderMedia(item)}
                    </React.Fragment>
                  ))}
                </div>
              )}

              <div className="training-detail-divider" />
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

          {gridAttachments.length > 0 && (
            <div className="training-detail-card">
              <div className="training-detail-card-header training-detail-card-header--compact">
                <h3 className="training-detail-section-title">Attachments</h3>
              </div>
              <div className="training-attachments-list">
                {gridAttachments.map((item: any) => (
                  <React.Fragment key={item?.id || item?.url}>
                    {renderMedia(item)}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
  );
};

export default Detail;
