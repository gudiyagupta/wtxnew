'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';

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
  return (
    <div
      className="d-flex justify-content-center align-items-center"
      style={{ height: '80vh' }}
    >
      Coming Soon
    </div>
  );
};

export default Dashboard;
