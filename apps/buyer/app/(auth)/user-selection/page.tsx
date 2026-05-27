/* eslint-disable react/no-unescaped-entities */
'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  Store,
  Sprout,
  Factory,
  Truck,
  HardHat,
} from 'lucide-react';
import {
  BUYER_URL,
  SELLER_URL,
  LOGISTICS_URL,
  TRANSX_URL,
} from '../../../constants/env';
import { clearUserData } from '../../../utils/functions';
import Cookies from 'js-cookie';
import AuthLayout from '../components/AuthLayout';

export default function RegisterControl() {
  const router = useRouter();
  const [selected, setSelected] = useState('Buyer');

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
        window.location.href = `${BUYER_URL}/register` || '';
        break;
      case 'Seller':
        window.location.href = `${SELLER_URL}/register` || '';
        break;
      case 'PPD':
        router.push('/register');
        break;
      case 'TRANSX':
        window.location.href = `${TRANSX_URL}/register` || '';
        break;
      case 'LaborX':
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
      description: 'Source direct from 97% of U.S. farms indexed and verified global producers. Payouts in 40+ countries. No middlemen. Escrow-protected.',
      IconComponent: Store,
      accentColor: '#3B82F6',  // Blue
      bgColor: '#EFF6FF',      // Light blue
    },
    {
      id: 'Seller',
      title: 'Farmers & Sellers',
      description: 'Your farm is likely already here. Claim it. Sell direct to global buyers, paid in local currency.',
      IconComponent: Sprout,
      accentColor: '#22C55E',  // Green
      bgColor: '#F0FDF4',      // Light green
    },
    {
      id: 'PPD',
      title: 'Packers, Processors & Distributors',
      description: 'Fill your capacity. Raw materials in, finished goods out, one auditable chain.',
      IconComponent: Factory,
      accentColor: '#F59E0B',  // Yellow
      bgColor: '#FEF9E7',      // Light yellow
    },
    {
      id: 'TRANSX',
      title: 'GoX & Transport',
      description: 'Bid on food freight across truck, rail, air, and sea. Tracked every mile, even when the signal drops. Paid on delivery, not net-60. Your fleet, matched to live loads.',
      IconComponent: Truck,
      accentColor: '#8B5CF6',  // Purple
      bgColor: '#F5F3FF',      // Light purple
    },
    {
      id: 'LaborX',
      title: 'LaborX & Workforce',
      description: 'Your visa, your work history, your verified employer, in one secure digital credential. Built for workers. Held by workers. Controlled by workers.',
      IconComponent: HardHat,
      accentColor: '#A855F7',  // Lavender
      bgColor: '#FAF5FF',      // Light lavender
    },
  ];

  return (
    <AuthLayout>
      {/* Sign In Link */}
      <div className="text-center mb-4">
        <p className="mb-0 auth-footer-text">
          Already have an account?{' '}
          <span
            onClick={() => router.push('/login')}
            className="auth-footer-link"
          >
            Login
          </span>
        </p>
      </div>

      {/* Main Heading */}
      <div className="text-center mb-2">
        <h1 className="user-selection-main-heading">
          You've seen the network.
        </h1>
        <h1 className="user-selection-main-heading">
          Now we verify you.
        </h1>
      </div>

      {/* Subheading */}
      <p className="user-selection-subheading text-center mb-2">
        Every buyer on World TradeX clears the same verification we apply to every supplier.
      </p>
      <p className="user-selection-subheading text-center mb-2">
        That's why the platform works.
      </p>

      {/* Brushstroke Divider */}
      <div className="user-selection-brushstroke text-center mb-4">
        <svg width="200" height="16" viewBox="0 0 200 16" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M2 8C30 3 60 12 100 8C140 3 170 12 198 8" stroke="#3B82F6" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>

      {/* CTA Text */}
      <p className="user-selection-cta text-center mb-4">
        Tell us about your business — we review applications within 48 hours.
      </p>

      <div className="user-selection-wrapper">
        <div className="user-selection-grid">
          {userTypes.map((type, index) => (
            <button
              key={type.id}
              className={`user-selection-card ${index === userTypes.length - 1 ? 'full-width-card' : ''} ${selected === type.id ? 'is-selected' : ''}`}
              onClick={() => {
                setSelected(type.id);
                navigateToRegister(type.id);
              }}
              style={{
                '--card-accent': type.accentColor,
                '--card-bg': type.bgColor,
              } as React.CSSProperties}
            >
              <div
                className="card-accent-bar"
                style={{ backgroundColor: type.accentColor }}
              />
              <div className="card-content">
                <div className="card-icon-title-wrapper">
                  <div
                    className="card-icon-wrapper"
                    style={{ backgroundColor: type.bgColor }}
                  >
                    <type.IconComponent
                      size={22}
                      color={type.accentColor}
                      strokeWidth={2}
                    />
                  </div>
                  <div>
                    <h3 className="user-selection-title" style={{ color: '#1E293B' }}>
                      {type.title}
                    </h3>
                    <div className="card-divider" style={{ backgroundColor: type.accentColor }} />
                  </div>
                </div>
                <p className="card-description">{type.description}</p>
              </div>
              <div
                className={`card-arrow-btn ${selected === type.id ? 'card-selected-btn' : ''}`}
                style={{ backgroundColor: type.bgColor }}
              >
                {selected === type.id ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={type.accentColor} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={type.accentColor} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 18l6-6-6-6"/>
                  </svg>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </AuthLayout>
  );
}