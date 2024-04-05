/* eslint-disable react/no-unescaped-entities */
import React, { useState } from 'react';
import { Storage } from 'aws-amplify';
import { toast } from 'react-hot-toast';
import countriesList from '../../../data/countries.json';
import EditAdditionalBusinessInfo from './editAdditionalBusinessInfo';
import EditPersonalInfo from './editPersonalInfo';
import EditBusinessInfo from './editBusinessInfo';

const SecondStep = (props: any) => {
  const { handleChange, values, touched, errors, setFieldValue } = props;
  const [isLoading, setIsLoading] = useState(false);

  // Upload Registration certificate documents
  const handleUploadDocx = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const toastId = toast.loading('Uploading...');
      try {
        setIsLoading(true);
        const file = e.target.files[0];
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${
            file.name.split('.')[1]
          }`,
          file,
          { contentType: file.type }
        );
        const url = await Storage.get(result.key, { level: 'public' });
        const ImageUrl = url.split('?')[0];

        const newState = structuredClone(values?.reg_certificate);
        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = ImageUrl;
        // newState[idx].medias.pop()
        newState.push(temp);
        toast.success('Uploaded');
        console.log('upload', newState);
        setFieldValue('reg_certificate', newState);
        setIsLoading(false);
      } catch (error) {
        console.log(error);
        setIsLoading(false);
        toast.error('Failed to upload ! Try again .');
      } finally {
        toast.dismiss(toastId);
      }
    }
  };

  // Upload Gst certificate documents
  const handleUploadVatDocx = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (e.target.files && e.target.files[0]) {
      const toastId = toast.loading('Uploading...');
      try {
        setIsLoading(true);
        const file = e.target.files[0];
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${
            file.name.split('.')[1]
          }`,
          file,
          { contentType: file.type }
        );
        const url = await Storage.get(result.key, { level: 'public' });
        const ImageUrl = url.split('?')[0];

        const newState1 = structuredClone(values?.gst_certificate);
        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = ImageUrl;
        // newState1[idx].medias.pop()
        newState1.push(temp);
        toast.success('Uploaded');
        setFieldValue('gst_certificate', newState1);
        setIsLoading(false);
      } catch (error) {
        console.log(error);
        setIsLoading(false);
        toast.error('Failed to upload ! Try again .');
      } finally {
        toast.dismiss(toastId);
      }
    }
  };

  return (
    <>
      <EditBusinessInfo />
      <EditAdditionalBusinessInfo />
      <EditPersonalInfo />
    </>
  );
};

export default SecondStep;
