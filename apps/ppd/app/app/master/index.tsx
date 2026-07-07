'use client';

import { useRouter } from 'next/navigation';
import React from 'react';
import { motion } from 'framer-motion';
import {
  pageEnterVariants,
  gridContainerVariants,
  cardVariants,
} from 'apps/ppd/utils/motionVariants';

const Master = () => {
  const router = useRouter();
  return (
    <motion.div
      className="table-tabs rounded h-100vh"
      variants={pageEnterVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="container pt-5">
        <motion.div
          className="row"
          variants={gridContainerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div className="col-lg-15" variants={cardVariants} custom={0}>
            <div className="master-container">
              <img
                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-cogj9zc6d6.png"
                alt="RFQ Setting"
                className="master_icon"
              />
            </div>
            <p className="master-title">RFQ Setting</p>
          </motion.div>
          <motion.div className="col-lg-15" variants={cardVariants} custom={1}>
            <div className="master-container">
              <img
                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-3tpwnu7n09j.png"
                alt="RFQ Setting"
                className="master_icon"
              />
            </div>
            <p className="master-title"> RFQ Setting</p>
          </motion.div>
          <motion.div className="col-lg-15" variants={cardVariants} custom={2}>
            <div className="master-container">
              <img
                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-cogj9zc6d6.png"
                alt="RFQ Setting"
                className="master_icon"
              />
            </div>
            <p className="master-title">PO Setting</p>
          </motion.div>
          <motion.div className="col-lg-15" variants={cardVariants} custom={3}>
            <div className="master-container">
              <img
                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-3tpwnu7n09j.png"
                alt="RFQ Setting"
                className="master_icon"
              />
            </div>
            <p className="master-title">Quotation Setting</p>
          </motion.div>
          <motion.div className="col-lg-15" variants={cardVariants} custom={4}>
            <div
              className="master-container"
              onClick={() => router.push('/app/master/address-master')}
            >
              <img
                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-z32ycdjaea.png"
                alt="RFQ Setting"
                className="master_icon"
              />
            </div>
            <p className="master-title">Address Master</p>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Master;
