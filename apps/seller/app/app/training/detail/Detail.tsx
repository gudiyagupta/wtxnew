'use client';
import { useQuery } from '@apollo/client';
import parse from 'html-react-parser';
import { GET_TUTORIAL_BY_ID } from 'apps/seller/graphql/mutation/trainingModule';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useState } from 'react';
import { BACK_ARROW_ICON } from 'apps/seller/assets';
import '../training.css';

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
    const bone = (w: string, h: string, extra?: React.CSSProperties): React.CSSProperties => ({
      width: w,
      height: h,
      borderRadius: 6,
      background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)',
      backgroundSize: '1200px 100%',
      animation: 'shimmer 1.4s ease-in-out infinite',
      display: 'block',
      ...extra,
    });

    return (
      <div className="training-detail-page">
        <div className="training-detail-wrapper">
          {/* Header row skeleton — same layout as the real header */}
          <div className="training-detail-header">
            <div style={bone('32px', '32px', { borderRadius: '50%', flexShrink: 0 })} />
            <div style={bone('220px', '22px')} />
          </div>

          {/* Main card skeleton */}
          <div className="training-detail-card training-detail-card--main">
            <div className="training-detail-card-head">
              <div style={bone('55%', '20px', { marginBottom: 12 })} />
              <div className="training-detail-divider" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                <div style={bone('90px', '14px')} />
                <div style={bone('100%', '14px')} />
                <div style={bone('85%', '14px')} />
                <div style={bone('70%', '14px')} />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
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
    </>
  );
};

export default Detail;
