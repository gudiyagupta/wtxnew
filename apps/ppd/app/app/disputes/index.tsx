'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';

const Disputes = () => {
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
      className="d-flex justify-content-center align-items-center fs-5"
      style={{ height: '86vh' }}
    >
      Zendesk Integration
    </div>
  );
};

export default Disputes;
