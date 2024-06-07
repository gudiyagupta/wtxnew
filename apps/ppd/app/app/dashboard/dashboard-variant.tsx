'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import RecentIcon from '../../../assets/recentIcon.png'

const Dashboard = () => {
  const router = useRouter();

  const validateAuth = () => {
    const loggedIn = localStorage.getItem('accessToken');
    return loggedIn;
  };

  useEffect(() => {
    if (!validateAuth()) {
      router.push('/login');
    }
  }, []);


  const data = [
    {
      text: 'You have new RFQ change request to <user Name>',
      time: 'Today 04:59 PM',
    },
    {
      text: 'You have new PO from <user Name>',
      time: 'Today 04:59 PM',
    },
    {
      text: 'You have new update on quotation send against RFQ #xxxxxxxxx',
      time: 'Today 04:59 PM',
    },
    {
      text: 'Status of order #xxxxxxxxxxx has been changed',
      time: 'Today 04:59 PM',
    },
    {
      text: 'You have new message from <user Name>',
      time: 'Today 04:59 PM',
    },
    {
      text: 'Status of order #xxxxxxxxxxx has been changed',
      time: 'Today 04:59 PM',
    },
    {
      text: 'You have new message from <user Name>',
      time: 'Today 04:59 PM',
    },
    {
      text: 'Status of order #xxxxxxxxxxx has been changed',
      time: 'Today 04:59 PM',
    },
    {
      text: 'You have new PO from <user Name>',
      time: 'Today 04:59 PM',
    },
  ];


  return (
    <div className="mt-10">
      <div className="container">
        <div className="row">
          <div className="col-12 col-md-4 col-lg-2 mb-4">
            <div className="cardDiv">
              <h2>24</h2>
              <p className='pt-3 text-dark'>RFQ Requests</p>
            </div>
          </div>
          <div className="col-12 col-md-4 col-lg-2 mb-4">
            <div className="cardDiv">
              <h2>12</h2>
              <p className='pt-3 text-dark'>PO Received</p>
            </div>
          </div>
          <div className="col-12 col-md-4 col-lg-2 mb-4">
            <div className="cardDiv">
              <h2>$15,125</h2>
              <p className='pt-3 text-dark'>Earning</p>
            </div>
          </div>
          <div className="col-12 col-md-4 col-lg-2 mb-4">
            <div className="cardDiv">
              <h2>19</h2>
              <p className='pt-3 text-dark'>Vehicles</p>
            </div>
          </div>
          <div className="col-12 col-md-4 col-lg-2 mb-4">
            <div className="cardDiv">
              <h2>24</h2>
              <p className='pt-3 text-dark'>Drivers</p>
            </div>
          </div>
          <div className="col-12 col-md-4 col-lg-2 mb-4">
            <div className="cardDiv">
              <h2>$5,461</h2>
              <p className='pt-3 text-dark'>Expenses</p>
            </div>
          </div>
        </div>

        {/* Activities Section */}
        <div className='mt-10'>
          <p className='fw-bold text-dark'>Recent Activities</p>
          <div className='recentDiv'>
            <div>
            {data?.map((item: any, index: number) => (
              <div
              className={`d-flex align-items-center p-4  ${
                index !== data.length - 1 ? 'custom-border-bottom' : ''}`}
                key={index}
              >
                <img
                  src={RecentIcon?.src}
                  alt="recent_icon"
                  width={32}
                  className="me-2"
                />
                <div className="flex-grow-1 me-2">{item.text}</div>
                <div className="text-end">{item.time}</div>
              </div>
            ))}
            </div>
          </div>
        </div>
        {/* Activities Section */}
      </div>
    </div>
  );
};

export default Dashboard;
