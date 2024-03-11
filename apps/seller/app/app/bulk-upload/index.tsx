"use client";

import Image from 'next/image';
import React, { useState } from 'react';


// Static imports
import Tabs from '../../../components/tabs';
import TemplateImage from "../../../assets/Template.png";

const BulkUpload = () => {
  const [options, setOptions] = useState([
    {
      name: 'Upload',
      status: true,
    },
    {
      name: 'Preview & Edit',
      status: false,
    },
    {
      name: 'Import',
      status: false,
    },
  ]);

  const updateOptions = (index:number) => {
    const updatedStatus = options.map((opt:any, index1:number) => {
        if(index === index1)
        return {...opt, status: true}

        else return { ...opt, status: false}
    })
    setOptions(updatedStatus)
  }
  return (
    <div className="table-tabs">
      <Tabs options={options} updateState={updateOptions} />
      <div className='mt-5'>
        <h2 className='table-title'>Bulk Upload</h2>
        <div className='bulk-container'>
            <div className='d-flex flex-column justify-content-center align-items-center'>
                <Image src={TemplateImage} alt="template" />
                <p className='redirect-link1 mt-5'>Don’t have template? Click here</p>
                <button className='btn-internal'>Download Template</button>
            </div>
        </div>
        <div className='d-flex justify-content-end mt-5'>
        <button className='btn-internal-1' style={{ marginRight: "10px"}}>Try Again</button>
        <button className='btn-internal'>Next</button>
        </div>
      </div>
    </div>
  );
};

export default BulkUpload;
