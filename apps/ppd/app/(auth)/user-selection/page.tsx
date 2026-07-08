/* eslint-disable react/no-unescaped-entities */
'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { ChevronRight } from 'lucide-react';
import {
  LOGISTICS_URL,
  SELLER_URL,
  BUYER_URL,
  TRANSX_URL,
} from '../../../constants/env';
import { clearUserData } from 'apps/ppd/utils';
import Cookies from 'js-cookie';
import AuthLayout from '../components/AuthLayout';
import LanguageDropdown from 'apps/ppd/components/currency/language-currency';
import { TradeBuyer, TradeSeller, TradePpd, TradeGox, TradeLaberx } from 'libs/shared/ui/src/assets/user-selection';
import customStroke from '../../../assets/custom_stroke 1.png';

export default function RegisterControl() {
  const router = useRouter();
  const [selected, setSelected] = useState('PPD');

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
      titleLine1: 'Traders &',
      titleLine2: 'Buyers',
      description: 'Source direct from 97% of U.S. farms indexed and verified global producers. Payouts in 40+ countries. No middlemen. Escrow-protected.',
      icon: TradeBuyer,
      accentColor: '#2F6BFF',  // Buyer Blue
      bgColor: '#EFF6FF',      // Light blue
    },
    {
      id: 'Seller',
      title: 'Farmers & Sellers',
      titleLine1: 'Farmers &',
      titleLine2: 'Sellers',
      description: 'Your farm is likely already here. Claim it. Sell direct to global buyers, paid in local currency.',
      icon: TradeSeller,
      accentColor: '#2DBE60',  // Seller Green
      bgColor: '#F0FDF4',      // Light green
    },
    {
      id: 'PPD',
      title: 'Packers, Processors & Distributors',
      titleLine1: 'Packers, Processors &',
      titleLine2: 'Distributors',
      description: 'Fill your capacity. Raw materials in, finished goods out, one auditable chain.',
      icon: TradePpd,
      accentColor: '#FF9F1C',  // PPD Orange
      bgColor: '#FFF7E6',      // Light orange
    },
    {
      id: 'TRANSX',
      title: 'GoX & Transport',
      titleLine1: 'GoX &',
      titleLine2: 'Transport',
      description: 'Bid on food freight across truck, rail, air, and sea. Tracked every mile, even when the signal drops. Paid on delivery, not net-60. Your fleet, matched to live loads.',
      icon: TradeGox,
      accentColor: '#8B5CF6',  // GOX Purple
      bgColor: '#F5F3FF',      // Light purple
    },
  ];

  return (
    <AuthLayout topRightContent={<LanguageDropdown />}>
      {/* Main Heading */}
      <div className="text-center mb-2">
        <h1 className="user-selection-main-heading">
          Empty capacity is dead money.
        </h1>
      </div>

     <p className="user-selection-subheading text-center mb-2">
      Match your processing, packing, and cold-chain capacity to live buyer demand — in minutes. Raw materials coordinated. Freight booked. Paid on completion, escrow-protected.
        </p>

      {/* Custom Stroke Divider */}
      <div className="custom-stroke-container text-center my-4">
        <Image
          src={customStroke}
          alt="Decorative stroke"
          width={280}
          height={35}
        />
      </div>

      {/* CTA Text */}
      <p className="user-selection-subheading text-center mb-4">
        Choose your role to continue and access the right tools for your business.
      </p>
      <div className="user-selection-wrapper">
        <div className="user-selection-grid">
          {userTypes.map((type) => (
            <button
              key={type.id}
              className={`user-selection-card ${selected === type.id ? 'is-selected' : ''}`}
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
                    <Image
                      src={type.icon}
                      alt={type.title}
                      width={50}
                      height={45}
                    />
                  </div>
                  <div>
                    <h3 className="user-selection-title" style={{ color: '#1E293B' }}>
                      {type.titleLine1}<br/>{type.titleLine2}
                    </h3>
                    <div className="card-divider" style={{ backgroundColor: type.accentColor }} />
                  </div>
                </div>
                <p className="card-description">{type.description}</p>
              </div>
              <div
                className={`card-arrow-btn ${selected === type.id ? 'card-selected-btn' : ''}`}
                style={{
                  backgroundColor: selected === type.id ? type.accentColor : type.bgColor,
                  color: selected === type.id ? '#ffffff' : type.accentColor
                }}
              >
                {selected === type.id ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
      {/* Sign In Link */}
      <div className="text-center mt-10">
        <p className="mb-0 auth-footer-text">
          Already have an account?{' '}
          <span
            onClick={() => router.push('/login')}
            className="auth-footer-link"
          >
            Login
            <ChevronRight size={14} strokeWidth={2.5} />
          </span>
        </p>
      </div>
    </AuthLayout>
  );
}