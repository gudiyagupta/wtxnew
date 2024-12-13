'use client';
import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { useSearchParams } from 'next/navigation';
// import Breadcrumb from '../../../../components/breadcrumb/BreadCrumb';
import toast from 'react-hot-toast';
import { GET_TUTORIAL_BY_ID } from 'apps/seller/graphql/mutation/trainingModule';
import { AdminPageHeader } from '@wtx/shared/ui';
import Breadcrumb from 'apps/seller/components/breadcrumb/breadcrumb';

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
    switch (item?.type) {
      case 'image':
        return (
          <a href={item?.url} target="_blank">
            <img
              alt="product_image"
              src={item?.url}
              height={200}
              width={200}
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
              autoPlay
              muted
              loop
              className="d-block "
              style={{
                width: '200px',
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
              width={200}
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
              width={200}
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
      <AdminPageHeader name="Training Management" />
      <div className="card h-100 card-lg">
        <div className="d-flex flex-column px-4 py-4 gap-2">
          <Breadcrumb
            items={[
              { label: 'Training Management', href: '/app/training' },
              { label: 'View Detail' },
            ]}
          />
          <h3>{tutorialData?.title}</h3>
          <div className="mt-2 d-flex gap-2 ps-3">
            {tutorialData?.attachments?.length > 0
              ? tutorialData?.attachments?.map((item: any) => RenderMedia(item))
              : 'No attachment found!'}
          </div>
          <p className="ms-4 mt-4">
            {stripHtmlTags(tutorialData?.description)}
          </p>
        </div>
      </div>
    </>
  );
};

export default Detail;
