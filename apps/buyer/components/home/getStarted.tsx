'use client';

import { Auth } from 'aws-amplify';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const GetStarted = () => {
  const [user, setUser] = useState<any>(null);
  const [userToken, setUserToken] = useState<any>('');

  useEffect(() => {
    handleGetUser();
  }, []);
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = window?.localStorage?.getItem('BuyerShipmentDetails');
      setUserToken(token);
    }
  }, []);

  const handleGetUser = async () => {
    try {
      const currentUser = await Auth.currentAuthenticatedUser();
      setUser(currentUser?.attributes);
    } catch (error) {
      console.error('Error fetching user: ', error);
    }
  };

  return (
    <>
      {!user && (
        <div
          className="container-fluid"
          style={{ background: 'url(/img/trade-assurance.jpg)' }}
        >
          <div className="container text-center p-8">
            <h1> Ready to get started</h1>
            <p>
              Explore from millions of products from trusted suppliers by
              signing up today.
            </p>
            {userToken && (
              <Link href="/register" className="btn btn-dark">
                Sign up
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default GetStarted;
