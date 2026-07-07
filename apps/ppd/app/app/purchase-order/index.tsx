'use client';

import { TableHeader } from '@wtx/shared/ui';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  pageEnterVariants,
  pageChildVariants,
} from 'apps/ppd/utils/motionVariants';

// Static imports
import Tabs from '../../../components/tabs';
import Filters from '../../../components/modal/po-request-filter';
import CancelPOFilters from '../../../components/modal/cancel-po-request-filter';
import PoRequests from './po-requests';
import AcceptedPO from './accepted-po';
import CancelPo from './cancel-po';
import CancelledPO from './cancelled-po';
import CompletedPO from './completed-po';

const RFQ = () => {
  const [open, setOpen] = useState(false);
  const [selctedTabIndex, setSelctedTabIndex] = useState('0');
  const [options, setOptions] = useState([
    {
      name: 'PO Requests',
      status: false,
    },
    {
      name: 'Accepted POs',
      status: false,
    },
    {
      name: 'Cancel PO Request',
      status: false,
    },
    {
      name: 'Cancelled POs',
      status: false,
    },
    {
      name: 'Completed POs',
      status: false,
    },
  ]);

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    window.localStorage.setItem('poTabIndex', index.toString());
    setOptions(updatedStatus);
  };

  useEffect(() => {
    const getTabIndex = window.localStorage.getItem('poTabIndex') || '0';
    setSelctedTabIndex(getTabIndex);
  }, [options]);

  return (
    <motion.section
      className="table-tabs rounded poContainer"
      variants={pageEnterVariants}
      initial="hidden"
      animate="visible"
    >
      <Tabs
        options={options}
        updateState={updateOptions}
        selectedTabPO={selctedTabIndex}
      />
      <div className="mt-5">
        <motion.div variants={pageChildVariants}>
          <h2 className="table-title">List</h2>
          <TableHeader
            isCalendar={false}
            customFilter
            statusOptions={['Filter 1']}
            onFilter={() => {
              setOpen(!open);
            }}
            searchPlaceholder="Search"
            // onChange={(e: any) => {
            //   setSearchParam(e.target.value);
            // }}
            // handleChange={(e: any) => setSelectFilter(e.target.value)}
          />
        </motion.div>
        <motion.div variants={pageChildVariants}>
          {(options[0]?.status || selctedTabIndex === '0') && (
            <>
              <PoRequests />
            </>
          )}
          {(options[1]?.status || selctedTabIndex === '1') && (
            <>
              <AcceptedPO />
            </>
          )}
          {(options[2]?.status || selctedTabIndex === '2') && <CancelPo />}
          {(options[3]?.status || selctedTabIndex === '3') && <CancelledPO />}
          {(options[4]?.status || selctedTabIndex === '4') && <CompletedPO />}
        </motion.div>
        {(open && options[3].status) || (open && options[4].status) ? (
          <CancelPOFilters
            cancelledStatus={options[3]?.status ? true : false}
            onClose={() => setOpen(false)}
          />
        ) : (
          open && (
            <Filters
              orderStatus={options[0]?.status ? false : true}
              onClose={() => setOpen(false)}
            />
          )
        )}
      </div>
    </motion.section>
  );
};

export default RFQ;
