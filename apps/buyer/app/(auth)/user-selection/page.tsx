/* eslint-disable react/no-unescaped-entities */
'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  LOGISTICS_URL,
  SELLER_URL,
  PPD_URL,
  TRANSX_URL,
} from '../../../constants/env';
import { clearUserData } from 'apps/buyer/utils/functions';
import Cookies from 'js-cookie';
import AuthLayout from '../components/AuthLayout';
import logoIcon from '../../../assets/auth/logo.png';
import buyerIcon from '../../../assets/auth/buyer.png';
import sellerIcon from '../../../assets/auth/seller.png';
import ppdIcon from '../../../assets/auth/ppd.png';
import goxIcon from '../../../assets/auth/gox.png';

export default function RegisterControl() {
  const router = useRouter();
  const [selected, setSelected] = useState('');

  const validateAuth = () => {
    const loggedIn = Cookies.get('accessToken');
    return loggedIn;
  };

  useEffect(() => {
    if (validateAuth()) {
      router.push('/app/dashboard');
    }
    clearUserData();
  }, []);

  const navigateToRegister = (userType: string) => {
    switch (userType) {
      case 'Buyer':
        router.push('/register');
        break;
      case 'Seller':
        window.location.href = `${SELLER_URL}/register` || '';
        break;
      case 'PPD':
        window.location.href = `${PPD_URL}/register` || '';
        break;
      case 'TRANSX':
        window.location.href = `${TRANSX_URL}/register` || '';
        break;
      case 'Log':
        window.location.href = `${LOGISTICS_URL}/register` || '';
        break;
      default:
        break;
    }
  };

  const userTypes = [
    {
      id: 'Buyer',
      title: 'Traders & Buyers',
      icon: buyerIcon,
    },
    {
      id: 'Seller',
      title: 'Farmers & Seller',
      icon: sellerIcon,
    },
    {
      id: 'PPD',
      title: 'Packers, Processors & Distributors',
      icon: ppdIcon,
    },
    {
      id: 'TRANSX',
      title: 'GoX & Transport',
      icon: goxIcon,
    },
  ];

  return (
    <AuthLayout>
      {/* Logo Section */}


      {/* Instruction Text */}
      <p className="auth-instruction-text mt-4">
        Fill in your details to register and begin <br/> your journey in global trade.
      </p>

      {/* User Type Selection Grid */}
      <div className="row g-3 mb-4">
        {userTypes.map((type) => (
          <div key={type.id} className="col-6">
            <button
              className={`user-selection-card ${
                selected === type.id ? 'user-selection-card-active' : ''
              }`}
              onClick={() => {
                setSelected(type.id);
                navigateToRegister(type.id);
              }}
            >
              <div className="user-selection-icon-wrapper">
                <Image
                  src={type.icon}
                  alt={type.title}
                  width={70}
                  height={70}
                  className="user-selection-icon"
                  style={{ objectFit: 'contain' }}
                />
              </div>
              <p className="user-selection-title">{type.title}</p>
            </button>
          </div>
        ))}
      </div>

      {/* Login Link */}
      <div className="text-center mt-16">
        <p className="mb-0 auth-footer-text">
          I already have an account?{' '}
          <span
            onClick={() => router.push('/login')}
            className="auth-footer-link"
          >
            Login
          </span>
        </p>
      </div>
    </AuthLayout>
  );
}
