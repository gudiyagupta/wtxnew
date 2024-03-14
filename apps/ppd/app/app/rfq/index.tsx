'use client';

import { TableHeader } from '@wtx/shared/ui';
import React, { useState } from 'react';

// Static imports
import Tabs from '../../../components/tabs';
import OpenRFQ from './open-rfq';
import InvitedRFQ from './invited-rfq';

const RFQ = () => {
  const [options, setOptions] = useState([
    {
      name: 'Open RFQ',
      status: true,
    },
    {
      name: 'Invited RFQ',
      status: false,
    },
    {
      name: 'Cancelled RFQ',
      status: false,
    },
    {
      name: 'Applied RFQ',
      status: false,
    },
    {
      name: 'Posted RFQ',
      status: false,
    },
  ]);

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    setOptions(updatedStatus);
  };
  return (
    <div className="table-tabs rounded">
      <Tabs options={options} updateState={updateOptions} />
      <div className="mt-5">
        <h2 className="table-title">List</h2>
        <TableHeader
          isCalendar={false}
          dropdown
          statusOptions={['Filter 1']}
          searchPlaceholder="Search"
          // onChange={(e: any) => {
          //   setSearchParam(e.target.value);
          // }}
          // handleChange={(e: any) => setSelectFilter(e.target.value)}
        />
        {options[0]?.status && (
          <>
            <OpenRFQ />
          </>
        )}
        {options[1]?.status && (
          <>
            <InvitedRFQ />
          </>
        )}
        {options[2]?.status && (
          <>
            <p className="header-main-1 mt-5">Import from Lorem Ipsum</p>
            <div>
              <div className="form-check freight-check d-flex align-items-center mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  value=""
                  // onChange={() => setFieldValue("air_freight", !values.air_freight)}
                  id="flexCheckChecked"
                  // checked={values.air_freight}
                />
                <label
                  className="freight-check-label"
                  htmlFor="flexCheckChecked"
                >
                  Product 1
                </label>
              </div>
              <div className="form-check freight-check d-flex align-items-center mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  value=""
                  // onChange={() => setFieldValue("air_freight", !values.air_freight)}
                  id="flexCheckChecked"
                  // checked={values.air_freight}
                />
                <label
                  className="freight-check-label"
                  htmlFor="flexCheckChecked"
                >
                  Product 2
                </label>
              </div>
              <div className="form-check freight-check d-flex align-items-center mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  value=""
                  // onChange={() => setFieldValue("air_freight", !values.air_freight)}
                  id="flexCheckChecked"
                  // checked={values.air_freight}
                />
                <label
                  className="freight-check-label"
                  htmlFor="flexCheckChecked"
                >
                  Product 3
                </label>
              </div>
              <div className="form-check freight-check d-flex align-items-center mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  value=""
                  // onChange={() => setFieldValue("air_freight", !values.air_freight)}
                  id="flexCheckChecked"
                  // checked={values.air_freight}
                />
                <label
                  className="freight-check-label"
                  htmlFor="flexCheckChecked"
                >
                  Product 4
                </label>
              </div>
              <div className="form-check freight-check d-flex align-items-center mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  value=""
                  // onChange={() => setFieldValue("air_freight", !values.air_freight)}
                  id="flexCheckChecked"
                  // checked={values.air_freight}
                />
                <label
                  className="freight-check-label"
                  htmlFor="flexCheckChecked"
                >
                  Product 5
                </label>
              </div>
              <div className="d-flex mt-7">
                <button className="btn-internal">Import</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RFQ;
